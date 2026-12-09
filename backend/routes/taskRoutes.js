const express = require('express');
const router = express.Router();
const taskController = require('../controllers/taskController');
const { verifyToken, requireRole } = require('../middleware/auth');

router.get('/', verifyToken, taskController.getAllTasks);
router.post('/', verifyToken, requireRole('organizer', 'admin'), taskController.createTask);
router.put('/:id', verifyToken, requireRole('organizer', 'admin'), taskController.updateTask);
router.patch('/:id/status', verifyToken, requireRole('organizer', 'admin'), taskController.updateTaskStatus);
router.delete('/:id', verifyToken, requireRole('organizer', 'admin'), taskController.deleteTask);

module.exports = router;

