const db = require('../config/db');
const logger = require('../utils/logger');

exports.createReview = async (req, res) => {
    try {
        const { listing_id, listing_type, rating, comment } = req.body;

        if (!['equipment', 'resource'].includes(listing_type)) {
            return res.status(400).json({ message: 'Invalid listing type.' });
        }

        if (rating < 1 || rating > 5) {
            return res.status(400).json({ message: 'Rating must be between 1 and 5.' });
        }

        const tableField = listing_type === 'equipment' ? 'owner_id' : 'seller_id';
        const tableName = listing_type === 'equipment' ? 'equipment_listings' : 'resources';

        const listing = db.prepare(`SELECT ${tableField} FROM ${tableName} WHERE id = ?`).get(listing_id);

        if (!listing) {
            return res.status(404).json({ message: 'Listing not found.' });
        }

        const existing = db.prepare(
            'SELECT id FROM reviews WHERE user_id = ? AND listing_id = ? AND listing_type = ?'
        ).get(req.user.id, listing_id, listing_type);

        if (existing) {
            return res.status(400).json({ message: 'You have already reviewed this listing.' });
        }

        const result = db.prepare(
            'INSERT INTO reviews (user_id, listing_id, listing_type, rating, comment) VALUES (?, ?, ?, ?, ?)'
        ).run(req.user.id, listing_id, listing_type, rating, comment || null);

        db.prepare(
            'INSERT INTO notifications (user_id, title, message, type) VALUES (?, ?, ?, ?)'
        ).run(listing[tableField], 'New Review', `You received a new review (${rating}/5) on your listing.`, 'review');

        logger.info(`Review created for ${listing_type} ${listing_id} by user ${req.user.id}`);

        res.status(201).json({
            message: 'Review submitted successfully.',
            id: result.lastInsertRowid
        });
    } catch (error) {
        logger.error('Create review error:', error.message);
        res.status(500).json({ message: 'Server error.' });
    }
};

exports.getListingReviews = async (req, res) => {
    try {
        const { listing_type } = req.params;
        const { listing_id } = req.query;

        const reviews = db.prepare(
            `SELECT r.*, u.full_name as reviewer_name, u.profile_image as reviewer_image
             FROM reviews r 
             LEFT JOIN users u ON r.user_id = u.id 
             WHERE r.listing_id = ? AND r.listing_type = ?
             ORDER BY r.created_at DESC`
        ).all(listing_id, listing_type);

        res.json(reviews);
    } catch (error) {
        logger.error('Get reviews error:', error.message);
        res.status(500).json({ message: 'Server error.' });
    }
};
