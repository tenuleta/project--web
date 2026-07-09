const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const validate = require('../middleware/validate');
const authenticate = require('../middleware/auth');
const {
    createBooking, getMyBookings, getOwnerBookings, updateBookingStatus
} = require('../controllers/bookingController');

router.post('/', authenticate, [
    body('equipment_id').isInt().withMessage('Equipment ID is required'),
    body('start_date').isISO8601().withMessage('Valid start date is required'),
    body('end_date').isISO8601().withMessage('Valid end date is required'),
    validate
], createBooking);

router.get('/my', authenticate, getMyBookings);
router.get('/owner', authenticate, getOwnerBookings);
router.patch('/:id/status', authenticate, [
    body('status').isIn(['confirmed', 'active', 'completed', 'cancelled']).withMessage('Invalid status'),
    validate
], updateBookingStatus);

module.exports = router;
