const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const validate = require('../middleware/validate');
const authenticate = require('../middleware/auth');
const authorize = require('../middleware/roleCheck');
const {
    getDashboardStats, getAllUsers, toggleUserStatus,
    getPendingListings, approveListing, rejectListing,
    getAllCategories, createCategory, deleteCategory
} = require('../controllers/adminController');

router.use(authenticate);
router.use(authorize('admin'));

router.get('/stats', getDashboardStats);
router.get('/users', getAllUsers);
router.patch('/users/:id/toggle-status', toggleUserStatus);
router.get('/pending-listings', getPendingListings);
router.patch('/listings/:id/approve', [
    body('type').isIn(['equipment', 'resource']).withMessage('Type must be equipment or resource'),
    validate
], approveListing);
router.patch('/listings/:id/reject', [
    body('type').isIn(['equipment', 'resource']).withMessage('Type must be equipment or resource'),
    validate
], rejectListing);
router.get('/categories', getAllCategories);
router.post('/categories', [
    body('name').trim().notEmpty().withMessage('Category name is required'),
    body('type').isIn(['equipment', 'resource']).withMessage('Type must be equipment or resource'),
    validate
], createCategory);
router.delete('/categories/:id', deleteCategory);

module.exports = router;
