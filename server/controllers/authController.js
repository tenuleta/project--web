const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const db = require('../config/db');
const logger = require('../utils/logger');

exports.register = async (req, res) => {
    try {
        const { full_name, email, password, role, phone, address } = req.body;

        const existing = db.prepare('SELECT id FROM users WHERE email = ?').get(email);
        if (existing) {
            return res.status(400).json({ message: 'Email already registered.' });
        }

        const salt = await bcrypt.genSalt(12);
        const password_hash = await bcrypt.hash(password, salt);

        const result = db.prepare(
            'INSERT INTO users (full_name, email, password_hash, role, phone, address) VALUES (?, ?, ?, ?, ?, ?)'
        ).run(full_name, email, password_hash, role || 'buyer', phone || null, address || null);

        const token = jwt.sign(
            { userId: result.lastInsertRowid, role: role || 'buyer' },
            process.env.JWT_SECRET,
            { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
        );

        const refreshToken = jwt.sign(
            { userId: result.lastInsertRowid },
            process.env.JWT_REFRESH_SECRET,
            { expiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '30d' }
        );

        logger.info(`New user registered: ${email} with role ${role || 'buyer'}`);

        res.status(201).json({
            message: 'Registration successful',
            token,
            refreshToken,
            user: {
                id: result.lastInsertRowid,
                full_name,
                email,
                role: role || 'buyer',
                phone,
                address
            }
        });
    } catch (error) {
        logger.error('Register error:', error.message);
        res.status(500).json({ message: 'Server error during registration.' });
    }
};

exports.login = async (req, res) => {
    try {
        const { email, password } = req.body;

        const user = db.prepare('SELECT * FROM users WHERE email = ?').get(email);
        if (!user) {
            return res.status(401).json({ message: 'Invalid email or password.' });
        }

        if (!user.is_active) {
            return res.status(403).json({ message: 'Account is deactivated.' });
        }

        const isMatch = await bcrypt.compare(password, user.password_hash);
        if (!isMatch) {
            return res.status(401).json({ message: 'Invalid email or password.' });
        }

        const token = jwt.sign(
            { userId: user.id, role: user.role },
            process.env.JWT_SECRET,
            { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
        );

        const refreshToken = jwt.sign(
            { userId: user.id },
            process.env.JWT_REFRESH_SECRET,
            { expiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '30d' }
        );

        logger.info(`User logged in: ${email}`);

        res.json({
            message: 'Login successful',
            token,
            refreshToken,
            user: {
                id: user.id,
                full_name: user.full_name,
                email: user.email,
                role: user.role,
                phone: user.phone,
                address: user.address,
                profile_image: user.profile_image
            }
        });
    } catch (error) {
        logger.error('Login error:', error.message);
        res.status(500).json({ message: 'Server error during login.' });
    }
};

exports.refreshToken = async (req, res) => {
    try {
        const { refreshToken } = req.body;
        if (!refreshToken) {
            return res.status(400).json({ message: 'Refresh token required.' });
        }

        const decoded = jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET);
        const user = db.prepare('SELECT id, role FROM users WHERE id = ?').get(decoded.userId);

        if (!user) {
            return res.status(404).json({ message: 'User not found.' });
        }

        const newToken = jwt.sign(
            { userId: user.id, role: user.role },
            process.env.JWT_SECRET,
            { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
        );

        res.json({ token: newToken });
    } catch (error) {
        if (error.name === 'TokenExpiredError') {
            return res.status(401).json({ message: 'Refresh token expired. Please login again.' });
        }
        return res.status(401).json({ message: 'Invalid refresh token.' });
    }
};

exports.getProfile = async (req, res) => {
    try {
        const user = db.prepare(
            'SELECT id, full_name, email, role, phone, address, profile_image, created_at FROM users WHERE id = ?'
        ).get(req.user.id);
        res.json(user);
    } catch (error) {
        logger.error('Get profile error:', error.message);
        res.status(500).json({ message: 'Server error.' });
    }
};

exports.updateProfile = async (req, res) => {
    try {
        const { full_name, phone, address } = req.body;
        let profile_image = req.body.profile_image || null;

        if (req.files && req.files.length > 0) {
            profile_image = `/uploads/avatars/${req.files[0].filename}`;
        }

        db.prepare(
            'UPDATE users SET full_name = ?, phone = ?, address = ?, profile_image = ? WHERE id = ?'
        ).run(full_name, phone, address, profile_image, req.user.id);

        logger.info(`User profile updated: ${req.user.email}`);
        res.json({ message: 'Profile updated successfully.' });
    } catch (error) {
        logger.error('Update profile error:', error.message);
        res.status(500).json({ message: 'Server error.' });
    }
};

exports.changePassword = async (req, res) => {
    try {
        const { current_password, new_password } = req.body;

        const user = db.prepare('SELECT password_hash FROM users WHERE id = ?').get(req.user.id);
        const isMatch = await bcrypt.compare(current_password, user.password_hash);

        if (!isMatch) {
            return res.status(400).json({ message: 'Current password is incorrect.' });
        }

        const salt = await bcrypt.genSalt(12);
        const password_hash = await bcrypt.hash(new_password, salt);

        db.prepare('UPDATE users SET password_hash = ? WHERE id = ?').run(password_hash, req.user.id);

        logger.info(`Password changed for user: ${req.user.email}`);
        res.json({ message: 'Password changed successfully.' });
    } catch (error) {
        logger.error('Change password error:', error.message);
        res.status(500).json({ message: 'Server error.' });
    }
};
