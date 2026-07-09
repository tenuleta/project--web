const db = require('../config/db');
const logger = require('../utils/logger');

exports.getMyNotifications = async (req, res) => {
    try {
        const notifications = db.prepare(
            'SELECT * FROM notifications WHERE user_id = ? ORDER BY created_at DESC LIMIT 50'
        ).all(req.user.id);
        res.json(notifications);
    } catch (error) {
        logger.error('Get notifications error:', error.message);
        res.status(500).json({ message: 'Server error.' });
    }
};

exports.markAsRead = async (req, res) => {
    try {
        db.prepare(
            'UPDATE notifications SET is_read = 1 WHERE id = ? AND user_id = ?'
        ).run(req.params.id, req.user.id);
        res.json({ message: 'Notification marked as read.' });
    } catch (error) {
        logger.error('Mark notification read error:', error.message);
        res.status(500).json({ message: 'Server error.' });
    }
};

exports.markAllAsRead = async (req, res) => {
    try {
        db.prepare(
            'UPDATE notifications SET is_read = 1 WHERE user_id = ?'
        ).run(req.user.id);
        res.json({ message: 'All notifications marked as read.' });
    } catch (error) {
        logger.error('Mark all read error:', error.message);
        res.status(500).json({ message: 'Server error.' });
    }
};

exports.getUnreadCount = async (req, res) => {
    try {
        const result = db.prepare(
            'SELECT COUNT(*) as count FROM notifications WHERE user_id = ? AND is_read = 0'
        ).get(req.user.id);
        res.json({ unread_count: result.count });
    } catch (error) {
        logger.error('Get unread count error:', error.message);
        res.status(500).json({ message: 'Server error.' });
    }
};
