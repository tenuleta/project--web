const express = require('express');
const router = express.Router();
const authenticate = require('../middleware/auth');
const {
    getMyNotifications, markAsRead, markAllAsRead, getUnreadCount
} = require('../controllers/notificationController');

router.get('/', authenticate, getMyNotifications);
router.get('/unread-count', authenticate, getUnreadCount);
router.patch('/:id/read', authenticate, markAsRead);
router.patch('/read-all', authenticate, markAllAsRead);

module.exports = router;
