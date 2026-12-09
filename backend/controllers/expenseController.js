const db = require('../config/db');

// Get expenses with budget summary & category breakdown
exports.getExpenses = async (req, res) => {
  try {
    const { event_id, category } = req.query;

    let sql = `
      SELECT ex.*, e.name AS event_name, e.budget AS event_budget
      FROM expenses ex
      JOIN events e ON ex.event_id = e.id
      WHERE 1=1
    `;
    const params = [];

    if (event_id && event_id !== 'All') {
      sql += ' AND ex.event_id = ?';
      params.push(event_id);
    }

    if (category && category !== 'All') {
      sql += ' AND ex.category = ?';
      params.push(category);
    }

    sql += ' ORDER BY ex.expense_date DESC, ex.id DESC';

    const [expenses] = await db.query(sql, params);

    // Compute total budget across filtered events
    let totalBudget = 0;
    if (event_id && event_id !== 'All') {
      const [ev] = await db.query('SELECT budget FROM events WHERE id = ?', [event_id]);
      totalBudget = ev.length > 0 ? parseFloat(ev[0].budget || 0) : 0;
    } else {
      const [ev] = await db.query('SELECT SUM(budget) AS grand_budget FROM events');
      totalBudget = ev.length > 0 ? parseFloat(ev[0].grand_budget || 0) : 0;
    }

    const totalExpenses = expenses.reduce((sum, item) => sum + parseFloat(item.amount || 0), 0);
    const remainingBudget = Math.max(0, totalBudget - totalExpenses);

    // Category distribution for Recharts
    const categoryTotals = {};
    expenses.forEach((item) => {
      const cat = item.category || 'Other';
      categoryTotals[cat] = (categoryTotals[cat] || 0) + parseFloat(item.amount || 0);
    });

    const categoryBreakdown = Object.keys(categoryTotals).map((cat) => ({
      name: cat,
      value: parseFloat(categoryTotals[cat].toFixed(2))
    }));

    res.json({
      success: true,
      count: expenses.length,
      summary: {
        totalBudget,
        totalExpenses: parseFloat(totalExpenses.toFixed(2)),
        remainingBudget: parseFloat(remainingBudget.toFixed(2)),
        categoryBreakdown
      },
      data: expenses
    });
  } catch (error) {
    console.error('Error fetching expenses:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch expenses.', error: error.message });
  }
};

// Add expense
exports.createExpense = async (req, res) => {
  try {
    const { event_id, category, title, amount, expense_date, notes } = req.body;

    if (!event_id || !category || !title || !amount || !expense_date) {
      return res.status(400).json({
        success: false,
        message: 'Event, category, title, amount, and expense date are required.'
      });
    }

    const [result] = await db.query(
      `INSERT INTO expenses (event_id, category, title, amount, expense_date, notes)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [event_id, category, title.trim(), parseFloat(amount), expense_date, notes || '']
    );

    // Check if event is now over budget, if so create notification for organizer
    const [budgetCheck] = await db.query(
      `SELECT e.id, e.name, e.budget, e.organizer_id,
              (SELECT SUM(amount) FROM expenses WHERE event_id = e.id) AS current_spent
       FROM events e WHERE e.id = ?`,
      [event_id]
    );

    if (budgetCheck.length > 0) {
      const { budget, current_spent, organizer_id, name } = budgetCheck[0];
      if (parseFloat(current_spent) > parseFloat(budget)) {
        await db.query(
          'INSERT INTO notifications (user_id, event_id, type, title, message) VALUES (?, ?, ?, ?, ?)',
          [
            organizer_id,
            event_id,
            'budget_alert',
            'Budget Alert',
            `Event "${name}" has exceeded its allocated budget of $${budget} (Total spent: $${current_spent}).`
          ]
        );
      }
    }

    res.status(201).json({ success: true, message: 'Expense recorded successfully!', expenseId: result.insertId });
  } catch (error) {
    console.error('Error recording expense:', error);
    res.status(500).json({ success: false, message: 'Failed to record expense.', error: error.message });
  }
};

// Update expense
exports.updateExpense = async (req, res) => {
  try {
    const { id } = req.params;
    const { category, title, amount, expense_date, notes, event_id } = req.body;

    const [existing] = await db.query('SELECT * FROM expenses WHERE id = ?', [id]);
    if (existing.length === 0) {
      return res.status(404).json({ success: false, message: 'Expense record not found.' });
    }

    const current = existing[0];

    await db.query(
      `UPDATE expenses SET 
        event_id = ?, category = ?, title = ?, amount = ?, expense_date = ?, notes = ?
       WHERE id = ?`,
      [
        event_id ?? current.event_id,
        category ?? current.category,
        title ?? current.title,
        amount ?? current.amount,
        expense_date ?? current.expense_date,
        notes ?? current.notes,
        id
      ]
    );

    res.json({ success: true, message: 'Expense updated successfully!' });
  } catch (error) {
    console.error('Error updating expense:', error);
    res.status(500).json({ success: false, message: 'Failed to update expense.', error: error.message });
  }
};

// Delete expense
exports.deleteExpense = async (req, res) => {
  try {
    const { id } = req.params;
    await db.query('DELETE FROM expenses WHERE id = ?', [id]);
    res.json({ success: true, message: 'Expense deleted successfully.' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to delete expense.', error: error.message });
  }
};

