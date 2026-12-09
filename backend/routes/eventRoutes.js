const express = require('express');
const router = express.Router();
const eventController = require('../controllers/eventController');
const { verifyToken, requireRole, optionalToken } = require('../middleware/auth');

router.get('/', optionalToken, eventController.getAllEvents);
router.get('/dashboard-stats', verifyToken, requireRole('organizer', 'admin'), eventController.getDashboardStats);
router.get('/:id', optionalToken, eventController.getEventById);
router.post('/', verifyToken, requireRole('organizer', 'admin'), eventController.createEvent);
router.put('/:id', verifyToken, requireRole('organizer', 'admin'), eventController.updateEvent);
router.delete('/:id', verifyToken, requireRole('organizer', 'admin'), eventController.deleteEvent);

module.exports = router;

