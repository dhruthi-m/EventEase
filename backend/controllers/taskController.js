const db = require('../config/db');

// Get all tasks with filters and progress statistics
exports.getAllTasks = async (req, res) => {
  try {
    const { event_id, priority, status, overdueOnly } = req.query;

    let sql = `
      SELECT t.*, e.name AS event_name, e.event_date
      FROM tasks t
      JOIN events e ON t.event_id = e.id
      WHERE 1=1
    `;
    const params = [];

    if (event_id && event_id !== 'All') {
      sql += ' AND t.event_id = ?';
      params.push(event_id);
    }

    if (priority && priority !== 'All') {
      sql += ' AND t.priority = ?';
      params.push(priority);
    }

    if (status && status !== 'All') {
      sql += ' AND t.status = ?';
      params.push(status);
    }

    if (overdueOnly === 'true') {
      sql += ' AND t.due_date < CURDATE() AND t.status != "Completed"';
    }

    sql += ' ORDER BY CASE t.priority WHEN "High" THEN 1 WHEN "Medium" THEN 2 WHEN "Low" THEN 3 ELSE 4 END, t.due_date ASC';

    const [tasks] = await db.query(sql, params);

    // Compute progress stats
    const [stats] = await db.query(
      `SELECT 
        COUNT(*) AS total_tasks,
        SUM(CASE WHEN status = 'Completed' THEN 1 ELSE 0 END) AS completed_tasks,
        SUM(CASE WHEN status = 'In Progress' THEN 1 ELSE 0 END) AS in_progress_tasks,
        SUM(CASE WHEN status = 'Pending' THEN 1 ELSE 0 END) AS pending_tasks,
        SUM(CASE WHEN due_date < CURDATE() AND status != 'Completed' THEN 1 ELSE 0 END) AS overdue_tasks
       FROM tasks t
       ${event_id && event_id !== 'All' ? 'WHERE t.event_id = ?' : ''}`,
      event_id && event_id !== 'All' ? [event_id] : []
    );

    const total = stats[0].total_tasks || 0;
    const completed = stats[0].completed_tasks || 0;
    const completionPercentage = total > 0 ? Math.round((completed / total) * 100) : 0;

    res.json({
      success: true,
      count: tasks.length,
      stats: {
        ...stats[0],
        completionPercentage
      },
      data: tasks
    });
  } catch (error) {
    console.error('Error fetching tasks:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch tasks.', error: error.message });
  }
};

// Create new task
exports.createTask = async (req, res) => {
  try {
    const { event_id, title, description, assigned_person, due_date, priority = 'Medium', status = 'Pending' } = req.body;

    if (!event_id || !title || !due_date) {
      return res.status(400).json({ success: false, message: 'Event, task title, and due date are required.' });
    }

    const [result] = await db.query(
      `INSERT INTO tasks (event_id, title, description, assigned_person, due_date, priority, status)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [event_id, title.trim(), description || '', assigned_person || '', due_date, priority, status]
    );

    res.status(201).json({ success: true, message: 'Task created successfully!', taskId: result.insertId });
  } catch (error) {
    console.error('Error creating task:', error);
    res.status(500).json({ success: false, message: 'Failed to create task.', error: error.message });
  }
};

// Update task
exports.updateTask = async (req, res) => {
  try {
    const { id } = req.params;
    const { title, description, assigned_person, due_date, priority, status, event_id } = req.body;

    const [existing] = await db.query('SELECT * FROM tasks WHERE id = ?', [id]);
    if (existing.length === 0) {
      return res.status(404).json({ success: false, message: 'Task not found.' });
    }

    const current = existing[0];

    await db.query(
      `UPDATE tasks SET 
        event_id = ?, title = ?, description = ?, assigned_person = ?, due_date = ?, priority = ?, status = ?
       WHERE id = ?`,
      [
        event_id ?? current.event_id,
        title ?? current.title,
        description ?? current.description,
        assigned_person ?? current.assigned_person,
        due_date ?? current.due_date,
        priority ?? current.priority,
        status ?? current.status,
        id
      ]
    );

    res.json({ success: true, message: 'Task updated successfully!' });
  } catch (error) {
    console.error('Error updating task:', error);
    res.status(500).json({ success: false, message: 'Failed to update task.', error: error.message });
  }
};

// Quick update task status
exports.updateTaskStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!['Pending', 'In Progress', 'Completed'].includes(status)) {
      return res.status(400).json({ success: false, message: 'Invalid task status.' });
    }

    await db.query('UPDATE tasks SET status = ? WHERE id = ?', [status, id]);
    res.json({ success: true, message: `Task status updated to ${status}!` });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to update task status.', error: error.message });
  }
};

// Delete task
exports.deleteTask = async (req, res) => {
  try {
    const { id } = req.params;
    await db.query('DELETE FROM tasks WHERE id = ?', [id]);
    res.json({ success: true, message: 'Task deleted successfully.' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to delete task.', error: error.message });
  }
};

