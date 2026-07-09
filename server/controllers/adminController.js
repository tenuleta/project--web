const db = require('../config/db');
const logger = require('../utils/logger');

exports.getDashboardStats = async (req, res) => {
    try {
        const users = db.prepare('SELECT COUNT(*) as count FROM users').get();
        const equipment = db.prepare('SELECT COUNT(*) as count FROM equipment_listings').get();
        const resources = db.prepare('SELECT COUNT(*) as count FROM resources').get();
        const bookings = db.prepare('SELECT COUNT(*) as count FROM bookings').get();
        const orders = db.prepare('SELECT COUNT(*) as count FROM orders').get();
        const revenue = db.prepare('SELECT COALESCE(SUM(total_price), 0) as total FROM bookings WHERE status = "completed"').get();
        const orderRevenue = db.prepare('SELECT COALESCE(SUM(total_price), 0) as total FROM orders WHERE status = "delivered"').get();

        res.json({
            total_users: users.count,
            total_equipment: equipment.count,
            total_resources: resources.count,
            total_bookings: bookings.count,
            total_orders: orders.count,
            booking_revenue: revenue.total,
            order_revenue: orderRevenue.total,
            total_revenue: parseFloat(revenue.total) + parseFloat(orderRevenue.total)
        });
    } catch (error) {
        logger.error('Dashboard stats error:', error.message);
        res.status(500).json({ message: 'Server error.' });
    }
};

exports.getAllUsers = async (req, res) => {
    try {
        const { role, page = 1, limit = 20 } = req.query;
        const offset = (page - 1) * limit;
        let query = 'SELECT id, full_name, email, role, phone, address, is_active, created_at FROM users WHERE 1=1';
        const params = [];

        if (role) { query += ' AND role = ?'; params.push(role); }

        query += ' ORDER BY created_at DESC LIMIT ? OFFSET ?';
        params.push(parseInt(limit), offset);

        const users = db.prepare(query).all(...params);
        res.json(users);
    } catch (error) {
        logger.error('Get all users error:', error.message);
        res.status(500).json({ message: 'Server error.' });
    }
};

exports.toggleUserStatus = async (req, res) => {
    try {
        const user = db.prepare('SELECT id, is_active FROM users WHERE id = ?').get(req.params.id);

        if (!user) {
            return res.status(404).json({ message: 'User not found.' });
        }

        const newStatus = user.is_active ? 0 : 1;
        db.prepare('UPDATE users SET is_active = ? WHERE id = ?').run(newStatus, req.params.id);

        logger.info(`User ${req.params.id} status toggled to ${newStatus ? 'active' : 'inactive'}`);
        res.json({ message: `User ${newStatus ? 'activated' : 'deactivated'} successfully.` });
    } catch (error) {
        logger.error('Toggle user status error:', error.message);
        res.status(500).json({ message: 'Server error.' });
    }
};

exports.getPendingListings = async (req, res) => {
    try {
        const equipment = db.prepare(
            `SELECT e.*, u.full_name as owner_name, c.name as category_name 
             FROM equipment_listings e 
             LEFT JOIN users u ON e.owner_id = u.id 
             LEFT JOIN categories c ON e.category_id = c.id 
             WHERE e.status = 'pending' 
             ORDER BY e.created_at DESC`
        ).all();

        const resources = db.prepare(
            `SELECT r.*, u.full_name as seller_name, c.name as category_name 
             FROM resources r 
             LEFT JOIN users u ON r.seller_id = u.id 
             LEFT JOIN categories c ON r.category_id = c.id 
             WHERE r.status = 'pending' 
             ORDER BY r.created_at DESC`
        ).all();

        res.json({ equipment, resources });
    } catch (error) {
        logger.error('Get pending listings error:', error.message);
        res.status(500).json({ message: 'Server error.' });
    }
};

exports.approveListing = async (req, res) => {
    try {
        const { type } = req.body;
        const table = type === 'equipment' ? 'equipment_listings' : 'resources';

        db.prepare(`UPDATE ${table} SET status = 'active' WHERE id = ?`).run(req.params.id);

        logger.info(`${type} listing ${req.params.id} approved by admin`);
        res.json({ message: 'Listing approved successfully.' });
    } catch (error) {
        logger.error('Approve listing error:', error.message);
        res.status(500).json({ message: 'Server error.' });
    }
};

exports.rejectListing = async (req, res) => {
    try {
        const { type } = req.body;
        const table = type === 'equipment' ? 'equipment_listings' : 'resources';

        db.prepare(`UPDATE ${table} SET status = 'inactive' WHERE id = ?`).run(req.params.id);

        logger.info(`${type} listing ${req.params.id} rejected by admin`);
        res.json({ message: 'Listing rejected.' });
    } catch (error) {
        logger.error('Reject listing error:', error.message);
        res.status(500).json({ message: 'Server error.' });
    }
};

exports.getAllCategories = async (req, res) => {
    try {
        const categories = db.prepare('SELECT * FROM categories ORDER BY type, name').all();
        res.json(categories);
    } catch (error) {
        logger.error('Get categories error:', error.message);
        res.status(500).json({ message: 'Server error.' });
    }
};

exports.createCategory = async (req, res) => {
    try {
        const { name, type, description } = req.body;

        const result = db.prepare(
            'INSERT INTO categories (name, type, description) VALUES (?, ?, ?)'
        ).run(name, type, description || null);

        logger.info(`Category created: ${name}`);
        res.status(201).json({ message: 'Category created.', id: result.lastInsertRowid });
    } catch (error) {
        logger.error('Create category error:', error.message);
        res.status(500).json({ message: 'Server error.' });
    }
};

exports.deleteCategory = async (req, res) => {
    try {
        db.prepare('DELETE FROM categories WHERE id = ?').run(req.params.id);
        logger.info(`Category deleted: ${req.params.id}`);
        res.json({ message: 'Category deleted.' });
    } catch (error) {
        logger.error('Delete category error:', error.message);
        res.status(500).json({ message: 'Server error.' });
    }
};
