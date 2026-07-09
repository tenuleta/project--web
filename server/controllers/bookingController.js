const db = require('../config/db');
const logger = require('../utils/logger');

exports.createBooking = async (req, res) => {
    try {
        const { equipment_id, start_date, end_date, notes } = req.body;

        const equipment = db.prepare(
            'SELECT * FROM equipment_listings WHERE id = ? AND is_available = 1 AND status = "active"'
        ).get(equipment_id);

        if (!equipment) {
            return res.status(404).json({ message: 'Equipment not found or not available.' });
        }

        const start = new Date(start_date);
        const end = new Date(end_date);
        const days = Math.ceil((end - start) / (1000 * 60 * 60 * 24));

        if (days <= 0) {
            return res.status(400).json({ message: 'End date must be after start date.' });
        }

        const total_price = days * parseFloat(equipment.price_per_day);

        const conflicting = db.prepare(
            `SELECT id FROM bookings 
             WHERE equipment_id = ? AND status IN ('pending', 'confirmed', 'active') 
             AND start_date <= ? AND end_date >= ?`
        ).get(equipment_id, end_date, start_date);

        if (conflicting) {
            return res.status(400).json({ message: 'Equipment is already booked for the selected dates.' });
        }

        const result = db.prepare(
            'INSERT INTO bookings (user_id, equipment_id, start_date, end_date, total_price, notes) VALUES (?, ?, ?, ?, ?, ?)'
        ).run(req.user.id, equipment_id, start_date, end_date, total_price, notes || null);

        db.prepare(
            'INSERT INTO notifications (user_id, title, message, type) VALUES (?, ?, ?, ?)'
        ).run(equipment.owner_id, 'New Booking Request', `Your equipment "${equipment.title}" has a new booking request.`, 'booking');

        logger.info(`Booking created: ${result.lastInsertRowid} by user ${req.user.id}`);

        res.status(201).json({
            message: 'Booking created successfully.',
            id: result.lastInsertRowid,
            total_price
        });
    } catch (error) {
        logger.error('Create booking error:', error.message);
        res.status(500).json({ message: 'Server error.' });
    }
};

exports.getMyBookings = async (req, res) => {
    try {
        const bookings = db.prepare(
            `SELECT b.*, e.title as equipment_title, e.price_per_day, e.location as equipment_location,
                    u.full_name as owner_name
             FROM bookings b 
             LEFT JOIN equipment_listings e ON b.equipment_id = e.id 
             LEFT JOIN users u ON e.owner_id = u.id 
             WHERE b.user_id = ? 
             ORDER BY b.created_at DESC`
        ).all(req.user.id);
        res.json(bookings);
    } catch (error) {
        logger.error('Get my bookings error:', error.message);
        res.status(500).json({ message: 'Server error.' });
    }
};

exports.getOwnerBookings = async (req, res) => {
    try {
        const bookings = db.prepare(
            `SELECT b.*, e.title as equipment_title, u.full_name as renter_name, u.email as renter_email, u.phone as renter_phone
             FROM bookings b 
             LEFT JOIN equipment_listings e ON b.equipment_id = e.id 
             LEFT JOIN users u ON b.user_id = u.id 
             WHERE e.owner_id = ? 
             ORDER BY b.created_at DESC`
        ).all(req.user.id);
        res.json(bookings);
    } catch (error) {
        logger.error('Get owner bookings error:', error.message);
        res.status(500).json({ message: 'Server error.' });
    }
};

exports.updateBookingStatus = async (req, res) => {
    try {
        const { status } = req.body;
        const allowedStatuses = ['confirmed', 'active', 'completed', 'cancelled'];

        if (!allowedStatuses.includes(status)) {
            return res.status(400).json({ message: 'Invalid status.' });
        }

        const booking = db.prepare(
            `SELECT b.*, e.owner_id, e.title as equipment_title, u.full_name as renter_name
             FROM bookings b 
             LEFT JOIN equipment_listings e ON b.equipment_id = e.id 
             LEFT JOIN users u ON b.user_id = u.id 
             WHERE b.id = ?`
        ).get(req.params.id);

        if (!booking) {
            return res.status(404).json({ message: 'Booking not found.' });
        }

        if (booking.owner_id !== req.user.id && req.user.role !== 'admin') {
            return res.status(403).json({ message: 'Unauthorized.' });
        }

        db.prepare('UPDATE bookings SET status = ? WHERE id = ?').run(status, req.params.id);

        db.prepare(
            'INSERT INTO notifications (user_id, title, message, type) VALUES (?, ?, ?, ?)'
        ).run(booking.user_id, 'Booking Status Updated', `Your booking for "${booking.equipment_title}" has been ${status}.`, 'booking');

        logger.info(`Booking ${req.params.id} status updated to ${status}`);
        res.json({ message: `Booking ${status} successfully.` });
    } catch (error) {
        logger.error('Update booking status error:', error.message);
        res.status(500).json({ message: 'Server error.' });
    }
};
