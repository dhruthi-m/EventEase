const express = require('express');
const router = express.Router();
const cateringController = require('../controllers/cateringController');
const { verifyToken, requireRole } = require('../middleware/auth');

router.get('/packages', cateringController.getAllPackages);
router.post('/packages', verifyToken, requireRole('organizer', 'admin'), cateringController.createPackage);
router.put('/packages/:id', verifyToken, requireRole('organizer', 'admin'), cateringController.updatePackage);
router.delete('/packages/:id', verifyToken, requireRole('organizer', 'admin'), cateringController.deletePackage);

router.get('/events', verifyToken, cateringController.getEventCatering);
router.post('/events', verifyToken, requireRole('organizer', 'admin'), cateringController.assignCateringToEvent);
router.put('/events/:id', verifyToken, requireRole('organizer', 'admin'), cateringController.updateEventCatering);
router.delete('/events/:id', verifyToken, requireRole('organizer', 'admin'), cateringController.deleteEventCatering);

module.exports = router;

