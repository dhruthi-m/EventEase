const express = require('express');
const router = express.Router();
const scheduleController = require('../controllers/scheduleController');
const { verifyToken, requireRole } = require('../middleware/auth');

router.get('/', scheduleController.getAllSchedules);
router.post('/', verifyToken, requireRole('organizer', 'admin'), scheduleController.createSchedule);
router.put('/:id', verifyToken, requireRole('organizer', 'admin'), scheduleController.updateSchedule);
router.delete('/:id', verifyToken, requireRole('organizer', 'admin'), scheduleController.deleteSchedule);

module.exports = router;

