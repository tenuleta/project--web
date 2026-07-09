const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const validate = require('../middleware/validate');
const authenticate = require('../middleware/auth');
const upload = require('../middleware/upload');
const {
    register, login, refreshToken, getProfile, updateProfile, changePassword
} = require('../controllers/authController');

router.post('/register', [
    body('full_name').trim().notEmpty().withMessage('Full name is required'),
    body('email').isEmail().withMessage('Valid email is required'),
    body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
    body('role').optional().isIn(['farmer', 'equipment_owner', 'buyer']).withMessage('Invalid role'),
    validate
], register);

router.post('/login', [
    body('email').isEmail().withMessage('Valid email is required'),
    body('password').notEmpty().withMessage('Password is required'),
    validate
], login);

router.post('/refresh', refreshToken);

router.get('/profile', authenticate, getProfile);

router.put('/profile', authenticate, upload('avatars', 1), updateProfile);

router.put('/change-password', authenticate, [
    body('current_password').notEmpty().withMessage('Current password is required'),
    body('new_password').isLength({ min: 6 }).withMessage('New password must be at least 6 characters'),
    validate
], changePassword);

module.exports = router;
