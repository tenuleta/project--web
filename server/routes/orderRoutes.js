const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const validate = require('../middleware/validate');
const authenticate = require('../middleware/auth');
const {
    createOrder, getMyOrders, getSellerOrders, updateOrderStatus
} = require('../controllers/orderController');

router.post('/', authenticate, [
    body('resource_id').isInt().withMessage('Resource ID is required'),
    body('quantity').isInt({ min: 1 }).withMessage('Quantity must be at least 1'),
    body('shipping_address').trim().notEmpty().withMessage('Shipping address is required'),
    validate
], createOrder);

router.get('/my', authenticate, getMyOrders);
router.get('/seller', authenticate, getSellerOrders);
router.patch('/:id/status', authenticate, [
    body('status').isIn(['confirmed', 'shipped', 'delivered', 'cancelled']).withMessage('Invalid status'),
    validate
], updateOrderStatus);

module.exports = router;
