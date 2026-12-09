const express = require('express');
const router = express.Router();
const expenseController = require('../controllers/expenseController');
const { verifyToken, requireRole } = require('../middleware/auth');

router.get('/', verifyToken, expenseController.getExpenses);
router.post('/', verifyToken, requireRole('organizer', 'admin'), expenseController.createExpense);
router.put('/:id', verifyToken, requireRole('organizer', 'admin'), expenseController.updateExpense);
router.delete('/:id', verifyToken, requireRole('organizer', 'admin'), expenseController.deleteExpense);

module.exports = router;

