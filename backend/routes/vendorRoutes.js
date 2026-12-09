const express = require('express');
const router = express.Router();
const vendorController = require('../controllers/vendorController');
const { verifyToken, requireRole } = require('../middleware/auth');

router.get('/', vendorController.getAllVendors);
router.get('/my-bookings', verifyToken, requireRole('vendor'), vendorController.getMyVendorBookings);
router.get('/:id', vendorController.getVendorById);
router.post('/', verifyToken, requireRole('organizer', 'admin'), vendorController.createVendor);
router.put('/:id', verifyToken, requireRole('organizer', 'admin', 'vendor'), vendorController.updateVendor);
router.delete('/:id', verifyToken, requireRole('organizer', 'admin'), vendorController.deleteVendor);

// Assign & manage vendor bookings
router.post('/assign', verifyToken, requireRole('organizer', 'admin'), vendorController.assignVendorToEvent);
router.put('/booking/:id', verifyToken, requireRole('organizer', 'admin', 'vendor'), vendorController.updateBookingStatus);
router.delete('/booking/:id', verifyToken, requireRole('organizer', 'admin'), vendorController.removeVendorFromEvent);

module.exports = router;

