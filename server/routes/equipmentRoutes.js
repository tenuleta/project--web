const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const validate = require('../middleware/validate');
const authenticate = require('../middleware/auth');
const authorize = require('../middleware/roleCheck');
const upload = require('../middleware/upload');
const {
    getAllEquipment, getEquipmentById, createEquipment, updateEquipment,
    deleteEquipment, getMyEquipment
} = require('../controllers/equipmentController');

router.get('/', getAllEquipment);
router.get('/my', authenticate, getMyEquipment);
router.get('/:id', getEquipmentById);

router.post('/', authenticate, authorize('equipment_owner', 'farmer', 'admin'), upload('equipment', 5), [
    body('title').trim().notEmpty().withMessage('Title is required'),
    body('price_per_day').isFloat({ min: 0 }).withMessage('Valid price per day is required'),
    validate
], createEquipment);

router.put('/:id', authenticate, upload('equipment', 5), updateEquipment);
router.delete('/:id', authenticate, deleteEquipment);

module.exports = router;
