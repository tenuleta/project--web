const jwt = require('jsonwebtoken');
const db = require('../config/db');
const logger = require('../utils/logger');

const authenticate = async (req, res, next) => {
    try {
        const authHeader = req.headers.authorization;
        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            return res.status(401).json({ message: 'Access denied. No token provided.' });
        }

        const token = authHeader.split(' ')[1];
        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        const user = db.prepare(
            'SELECT id, full_name, email, role, is_active FROM users WHERE id = ?'
        ).get(decoded.userId);

        if (!user) {
            return res.status(401).json({ message: 'User not found.' });
        }

        if (!user.is_active) {
            return res.status(403).json({ message: 'Account is deactivated.' });
        }

        req.user = user;
        next();
    } catch (error) {
        if (error.name === 'TokenExpiredError') {
            return res.status(401).json({ message: 'Token expired.' });
        }
        if (error.name === 'JsonWebTokenError') {
            return res.status(401).json({ message: 'Invalid token.' });
        }
        logger.error('Auth middleware error:', error.message);
        return res.status(500).json({ message: 'Internal server error.' });
    }
};

module.exports = authenticate;
