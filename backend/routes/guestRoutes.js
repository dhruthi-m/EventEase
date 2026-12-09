const express = require('express');
const router = express.Router();
const guestController = require('../controllers/guestController');
const { verifyToken, requireRole, optionalToken } = require('../middleware/auth');

router.get('/', verifyToken, guestController.getAllGuests);
router.post('/register-self', optionalToken, guestController.registerSelfForEvent);
router.get('/my-registrations', verifyToken, guestController.getMyRegistrations);
router.delete('/registration/:registration_id', verifyToken, guestController.cancelMyRegistration);
router.post('/', verifyToken, requireRole('organizer', 'admin'), guestController.createGuest);
router.put('/:id', verifyToken, requireRole('organizer', 'admin'), guestController.updateGuest);
router.delete('/:id', verifyToken, requireRole('organizer', 'admin'), guestController.deleteGuest);

module.exports = router;

