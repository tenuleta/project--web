const db = require('../config/db');
const logger = require('../utils/logger');

exports.createOrder = async (req, res) => {
    try {
        const { resource_id, quantity, shipping_address, notes } = req.body;

        const resource = db.prepare(
            'SELECT * FROM resources WHERE id = ? AND is_available = 1 AND status = "active"'
        ).get(resource_id);

        if (!resource) {
            return res.status(404).json({ message: 'Resource not found or not available.' });
        }

        if (resource.quantity < quantity) {
            return res.status(400).json({ message: `Only ${resource.quantity} ${resource.unit} available.` });
        }

        const total_price = quantity * parseFloat(resource.price);

        const result = db.prepare(
            'INSERT INTO orders (buyer_id, resource_id, quantity, total_price, shipping_address, notes) VALUES (?, ?, ?, ?, ?, ?)'
        ).run(req.user.id, resource_id, quantity, total_price, shipping_address, notes || null);

        db.prepare(
            'UPDATE resources SET quantity = quantity - ? WHERE id = ?'
        ).run(quantity, resource_id);

        db.prepare(
            'INSERT INTO notifications (user_id, title, message, type) VALUES (?, ?, ?, ?)'
        ).run(resource.seller_id, 'New Order', `Your resource "${resource.title}" has been ordered (${quantity} ${resource.unit}).`, 'order');

        logger.info(`Order created: ${result.lastInsertRowid} by user ${req.user.id}`);

        res.status(201).json({
            message: 'Order placed successfully.',
            id: result.lastInsertRowid,
            total_price
        });
    } catch (error) {
        logger.error('Create order error:', error.message);
        res.status(500).json({ message: 'Server error.' });
    }
};

exports.getMyOrders = async (req, res) => {
    try {
        const orders = db.prepare(
            `SELECT o.*, r.title as resource_title, r.price, r.unit,
                    u.full_name as seller_name
             FROM orders o 
             LEFT JOIN resources r ON o.resource_id = r.id 
             LEFT JOIN users u ON r.seller_id = u.id 
             WHERE o.buyer_id = ? 
             ORDER BY o.created_at DESC`
        ).all(req.user.id);
        res.json(orders);
    } catch (error) {
        logger.error('Get my orders error:', error.message);
        res.status(500).json({ message: 'Server error.' });
    }
};

exports.getSellerOrders = async (req, res) => {
    try {
        const orders = db.prepare(
            `SELECT o.*, r.title as resource_title, u.full_name as buyer_name, u.email as buyer_email, u.phone as buyer_phone, u.address as buyer_address
             FROM orders o 
             LEFT JOIN resources r ON o.resource_id = r.id 
             LEFT JOIN users u ON o.buyer_id = u.id 
             WHERE r.seller_id = ? 
             ORDER BY o.created_at DESC`
        ).all(req.user.id);
        res.json(orders);
    } catch (error) {
        logger.error('Get seller orders error:', error.message);
        res.status(500).json({ message: 'Server error.' });
    }
};

exports.updateOrderStatus = async (req, res) => {
    try {
        const { status } = req.body;
        const allowedStatuses = ['confirmed', 'shipped', 'delivered', 'cancelled'];

        if (!allowedStatuses.includes(status)) {
            return res.status(400).json({ message: 'Invalid status.' });
        }

        const order = db.prepare(
            `SELECT o.*, r.seller_id, r.title as resource_title, u.full_name as buyer_name
             FROM orders o 
             LEFT JOIN resources r ON o.resource_id = r.id 
             LEFT JOIN users u ON o.buyer_id = u.id 
             WHERE o.id = ?`
        ).get(req.params.id);

        if (!order) {
            return res.status(404).json({ message: 'Order not found.' });
        }

        if (order.seller_id !== req.user.id && req.user.role !== 'admin') {
            return res.status(403).json({ message: 'Unauthorized.' });
        }

        db.prepare('UPDATE orders SET status = ? WHERE id = ?').run(status, req.params.id);

        db.prepare(
            'INSERT INTO notifications (user_id, title, message, type) VALUES (?, ?, ?, ?)'
        ).run(order.buyer_id, 'Order Status Updated', `Your order for "${order.resource_title}" has been ${status}.`, 'order');

        logger.info(`Order ${req.params.id} status updated to ${status}`);
        res.json({ message: `Order ${status} successfully.` });
    } catch (error) {
        logger.error('Update order status error:', error.message);
        res.status(500).json({ message: 'Server error.' });
    }
};
