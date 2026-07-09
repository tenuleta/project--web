const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const validate = require('../middleware/validate');
const authenticate = require('../middleware/auth');
const { createReview, getListingReviews } = require('../controllers/reviewController');

router.post('/', authenticate, [
    body('listing_id').isInt().withMessage('Listing ID is required'),
    body('listing_type').isIn(['equipment', 'resource']).withMessage('Listing type must be equipment or resource'),
    body('rating').isInt({ min: 1, max: 5 }).withMessage('Rating must be between 1 and 5'),
    validate
], createReview);

router.get('/:listing_type', getListingReviews);

module.exports = router;
