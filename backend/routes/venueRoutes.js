const express = require('express');
const router = express.Router();
const venueController = require('../controllers/venueController');
const { verifyToken, requireRole } = require('../middleware/auth');

router.get('/', venueController.getAllVenues);
router.get('/check-availability', venueController.checkAvailability);
router.get('/:id', venueController.getVenueById);
router.post('/', verifyToken, requireRole('organizer', 'admin'), venueController.createVenue);
router.put('/:id', verifyToken, requireRole('organizer', 'admin'), venueController.updateVenue);
router.delete('/:id', verifyToken, requireRole('organizer', 'admin'), venueController.deleteVenue);

module.exports = router;

