const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const validate = require('../middleware/validate');
const authenticate = require('../middleware/auth');
const authorize = require('../middleware/roleCheck');
const upload = require('../middleware/upload');
const {
    getAllResources, getResourceById, createResource, updateResource,
    deleteResource, getMyResources
} = require('../controllers/resourceController');

router.get('/', getAllResources);
router.get('/my', authenticate, getMyResources);
router.get('/:id', getResourceById);

router.post('/', authenticate, authorize('farmer', 'equipment_owner', 'buyer', 'admin'), upload('resources', 5), [
    body('title').trim().notEmpty().withMessage('Title is required'),
    body('price').isFloat({ min: 0 }).withMessage('Valid price is required'),
    body('quantity').isInt({ min: 1 }).withMessage('Quantity must be at least 1'),
    validate
], createResource);

router.put('/:id', authenticate, upload('resources', 5), updateResource);
router.delete('/:id', authenticate, deleteResource);

module.exports = router;
