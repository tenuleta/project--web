const db = require('../config/db');
const logger = require('../utils/logger');

exports.getAllResources = async (req, res) => {
    try {
        const { category, location, min_price, max_price, search, page = 1, limit = 10 } = req.query;
        const offset = (page - 1) * limit;
        let query = `SELECT r.*, u.full_name as seller_name, c.name as category_name 
                     FROM resources r 
                     LEFT JOIN users u ON r.seller_id = u.id 
                     LEFT JOIN categories c ON r.category_id = c.id 
                     WHERE r.status = 'active'`;
        const params = [];

        if (category) { query += ' AND r.category_id = ?'; params.push(category); }
        if (location) { query += ' AND r.location LIKE ?'; params.push(`%${location}%`); }
        if (min_price) { query += ' AND r.price >= ?'; params.push(parseFloat(min_price)); }
        if (max_price) { query += ' AND r.price <= ?'; params.push(parseFloat(max_price)); }
        if (search) { query += ' AND (r.title LIKE ? OR r.description LIKE ?)'; params.push(`%${search}%`, `%${search}%`); }

        const countResult = db.prepare(`SELECT COUNT(*) as total FROM resources r WHERE r.status = 'active'`).get();

        query += ' ORDER BY r.created_at DESC LIMIT ? OFFSET ?';
        params.push(parseInt(limit), offset);

        const resources = db.prepare(query).all(...params);

        res.json({
            data: resources,
            pagination: {
                page: parseInt(page),
                limit: parseInt(limit),
                total: countResult.total,
                pages: Math.ceil(countResult.total / limit)
            }
        });
    } catch (error) {
        logger.error('Get all resources error:', error.message);
        res.status(500).json({ message: 'Server error.' });
    }
};

exports.getResourceById = async (req, res) => {
    try {
        const resource = db.prepare(
            `SELECT r.*, u.full_name as seller_name, u.email as seller_email, u.phone as seller_phone,
                    c.name as category_name
             FROM resources r 
             LEFT JOIN users u ON r.seller_id = u.id 
             LEFT JOIN categories c ON r.category_id = c.id 
             WHERE r.id = ?`
        ).get(req.params.id);

        if (!resource) {
            return res.status(404).json({ message: 'Resource not found.' });
        }

        const reviews = db.prepare(
            `SELECT r.*, u.full_name as reviewer_name 
             FROM reviews r 
             LEFT JOIN users u ON r.user_id = u.id 
             WHERE r.listing_id = ? AND r.listing_type = 'resource'`
        ).all(req.params.id);

        res.json({ ...resource, reviews });
    } catch (error) {
        logger.error('Get resource by id error:', error.message);
        res.status(500).json({ message: 'Server error.' });
    }
};

exports.createResource = async (req, res) => {
    try {
        const { title, description, price, quantity, unit, category_id, location } = req.body;

        const images = req.files ? req.files.map(f => `/uploads/resources/${f.filename}`) : [];

        const result = db.prepare(
            `INSERT INTO resources (seller_id, category_id, title, description, price, quantity, unit, location, images) 
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
        ).run(req.user.id, category_id || null, title, description, parseFloat(price), parseInt(quantity), unit || 'pieces', location, JSON.stringify(images));

        logger.info(`Resource created: "${title}" by user ${req.user.id}`);

        res.status(201).json({
            message: 'Resource created successfully.',
            id: result.lastInsertRowid
        });
    } catch (error) {
        logger.error('Create resource error:', error.message);
        res.status(500).json({ message: 'Server error.' });
    }
};

exports.updateResource = async (req, res) => {
    try {
        const existing = db.prepare(
            'SELECT * FROM resources WHERE id = ? AND seller_id = ?'
        ).get(req.params.id, req.user.id);

        if (!existing) {
            return res.status(404).json({ message: 'Resource not found or unauthorized.' });
        }

        const { title, description, price, quantity, unit, category_id, location, is_available } = req.body;

        let images = existing.images;
        if (req.files && req.files.length > 0) {
            images = JSON.stringify(req.files.map(f => `/uploads/resources/${f.filename}`));
        }

        db.prepare(
            `UPDATE resources SET title = ?, description = ?, price = ?, quantity = ?, 
             unit = ?, category_id = ?, location = ?, images = ?, is_available = ? 
             WHERE id = ?`
        ).run(title, description, parseFloat(price), parseInt(quantity), unit, category_id, location, images, is_available ? 1 : 0, req.params.id);

        logger.info(`Resource updated: ${req.params.id}`);
        res.json({ message: 'Resource updated successfully.' });
    } catch (error) {
        logger.error('Update resource error:', error.message);
        res.status(500).json({ message: 'Server error.' });
    }
};

exports.deleteResource = async (req, res) => {
    try {
        const existing = db.prepare(
            'SELECT * FROM resources WHERE id = ? AND seller_id = ?'
        ).get(req.params.id, req.user.id);

        if (!existing) {
            return res.status(404).json({ message: 'Resource not found or unauthorized.' });
        }

        db.prepare('DELETE FROM resources WHERE id = ?').run(req.params.id);

        logger.info(`Resource deleted: ${req.params.id}`);
        res.json({ message: 'Resource deleted successfully.' });
    } catch (error) {
        logger.error('Delete resource error:', error.message);
        res.status(500).json({ message: 'Server error.' });
    }
};

exports.getMyResources = async (req, res) => {
    try {
        const resources = db.prepare(
            `SELECT r.*, c.name as category_name 
             FROM resources r 
             LEFT JOIN categories c ON r.category_id = c.id 
             WHERE r.seller_id = ? 
             ORDER BY r.created_at DESC`
        ).all(req.user.id);
        res.json(resources);
    } catch (error) {
        logger.error('Get my resources error:', error.message);
        res.status(500).json({ message: 'Server error.' });
    }
};
