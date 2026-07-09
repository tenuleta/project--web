const db = require('../config/db');
const logger = require('../utils/logger');

exports.getAllEquipment = async (req, res) => {
    try {
        const { category, location, min_price, max_price, search, page = 1, limit = 10 } = req.query;
        const offset = (page - 1) * limit;
        let query = `SELECT e.*, u.full_name as owner_name, c.name as category_name 
                     FROM equipment_listings e 
                     LEFT JOIN users u ON e.owner_id = u.id 
                     LEFT JOIN categories c ON e.category_id = c.id 
                     WHERE e.status = 'active'`;
        const params = [];

        if (category) { query += ' AND e.category_id = ?'; params.push(category); }
        if (location) { query += ' AND e.location LIKE ?'; params.push(`%${location}%`); }
        if (min_price) { query += ' AND e.price_per_day >= ?'; params.push(parseFloat(min_price)); }
        if (max_price) { query += ' AND e.price_per_day <= ?'; params.push(parseFloat(max_price)); }
        if (search) { query += ' AND (e.title LIKE ? OR e.description LIKE ?)'; params.push(`%${search}%`, `%${search}%`); }

        const countResult = db.prepare(`SELECT COUNT(*) as total FROM equipment_listings e WHERE e.status = 'active'`).get();

        query += ' ORDER BY e.created_at DESC LIMIT ? OFFSET ?';
        params.push(parseInt(limit), offset);

        const equipment = db.prepare(query).all(...params);

        res.json({
            data: equipment,
            pagination: {
                page: parseInt(page),
                limit: parseInt(limit),
                total: countResult.total,
                pages: Math.ceil(countResult.total / limit)
            }
        });
    } catch (error) {
        logger.error('Get all equipment error:', error.message);
        res.status(500).json({ message: 'Server error.' });
    }
};

exports.getEquipmentById = async (req, res) => {
    try {
        const equipment = db.prepare(
            `SELECT e.*, u.full_name as owner_name, u.email as owner_email, u.phone as owner_phone,
                    c.name as category_name
             FROM equipment_listings e 
             LEFT JOIN users u ON e.owner_id = u.id 
             LEFT JOIN categories c ON e.category_id = c.id 
             WHERE e.id = ?`
        ).get(req.params.id);

        if (!equipment) {
            return res.status(404).json({ message: 'Equipment not found.' });
        }

        const reviews = db.prepare(
            `SELECT r.*, u.full_name as reviewer_name 
             FROM reviews r 
             LEFT JOIN users u ON r.user_id = u.id 
             WHERE r.listing_id = ? AND r.listing_type = 'equipment'`
        ).all(req.params.id);

        res.json({ ...equipment, reviews });
    } catch (error) {
        logger.error('Get equipment by id error:', error.message);
        res.status(500).json({ message: 'Server error.' });
    }
};

exports.createEquipment = async (req, res) => {
    try {
        const { title, description, price_per_day, category_id, location, condition: itemCondition } = req.body;

        const images = req.files ? req.files.map(f => `/uploads/equipment/${f.filename}`) : [];

        const result = db.prepare(
            `INSERT INTO equipment_listings (owner_id, category_id, title, description, price_per_day, location, images, condition) 
             VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
        ).run(req.user.id, category_id || null, title, description, parseFloat(price_per_day), location, JSON.stringify(images), itemCondition || 'good');

        logger.info(`Equipment listing created: "${title}" by user ${req.user.id}`);

        res.status(201).json({
            message: 'Equipment listing created successfully.',
            id: result.lastInsertRowid
        });
    } catch (error) {
        logger.error('Create equipment error:', error.message);
        res.status(500).json({ message: 'Server error.' });
    }
};

exports.updateEquipment = async (req, res) => {
    try {
        const existing = db.prepare(
            'SELECT * FROM equipment_listings WHERE id = ? AND owner_id = ?'
        ).get(req.params.id, req.user.id);

        if (!existing) {
            return res.status(404).json({ message: 'Equipment not found or unauthorized.' });
        }

        const { title, description, price_per_day, category_id, location, condition: itemCondition, is_available } = req.body;

        let images = existing.images;
        if (req.files && req.files.length > 0) {
            images = JSON.stringify(req.files.map(f => `/uploads/equipment/${f.filename}`));
        }

        db.prepare(
            `UPDATE equipment_listings SET title = ?, description = ?, price_per_day = ?, 
             category_id = ?, location = ?, images = ?, condition = ?, is_available = ? 
             WHERE id = ?`
        ).run(title, description, parseFloat(price_per_day), category_id, location, images, itemCondition, is_available ? 1 : 0, req.params.id);

        logger.info(`Equipment listing updated: ${req.params.id}`);
        res.json({ message: 'Equipment listing updated successfully.' });
    } catch (error) {
        logger.error('Update equipment error:', error.message);
        res.status(500).json({ message: 'Server error.' });
    }
};

exports.deleteEquipment = async (req, res) => {
    try {
        const existing = db.prepare(
            'SELECT * FROM equipment_listings WHERE id = ? AND owner_id = ?'
        ).get(req.params.id, req.user.id);

        if (!existing) {
            return res.status(404).json({ message: 'Equipment not found or unauthorized.' });
        }

        db.prepare('DELETE FROM equipment_listings WHERE id = ?').run(req.params.id);

        logger.info(`Equipment listing deleted: ${req.params.id}`);
        res.json({ message: 'Equipment listing deleted successfully.' });
    } catch (error) {
        logger.error('Delete equipment error:', error.message);
        res.status(500).json({ message: 'Server error.' });
    }
};

exports.getMyEquipment = async (req, res) => {
    try {
        const equipment = db.prepare(
            `SELECT e.*, c.name as category_name 
             FROM equipment_listings e 
             LEFT JOIN categories c ON e.category_id = c.id 
             WHERE e.owner_id = ? 
             ORDER BY e.created_at DESC`
        ).all(req.user.id);
        res.json(equipment);
    } catch (error) {
        logger.error('Get my equipment error:', error.message);
        res.status(500).json({ message: 'Server error.' });
    }
};
