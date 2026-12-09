const db = require('../config/db');

// Overall platform metrics for Admin Dashboard
exports.getAdminStats = async (req, res) => {
  try {
    const [userMetrics] = await db.query(
      `SELECT 
        COUNT(*) AS total_users,
        SUM(CASE WHEN role = 'organizer' THEN 1 ELSE 0 END) AS total_organizers,
        SUM(CASE WHEN role = 'vendor' THEN 1 ELSE 0 END) AS total_vendors,
        SUM(CASE WHEN role = 'guest' THEN 1 ELSE 0 END) AS total_guests,
        SUM(CASE WHEN role = 'admin' THEN 1 ELSE 0 END) AS total_admins,
        SUM(CASE WHEN status = 'active' THEN 1 ELSE 0 END) AS active_users,
        SUM(CASE WHEN status = 'inactive' THEN 1 ELSE 0 END) AS inactive_users
       FROM users`
    );

    const [eventMetrics] = await db.query(
      `SELECT 
        COUNT(*) AS total_events,
        SUM(CASE WHEN status = 'Completed' THEN 1 ELSE 0 END) AS completed_events,
        SUM(CASE WHEN status = 'Upcoming' THEN 1 ELSE 0 END) AS upcoming_events,
        SUM(CASE WHEN status = 'Planning' THEN 1 ELSE 0 END) AS planning_events,
        SUM(budget) AS total_budget_managed
       FROM events`
    );

    const [venueMetrics] = await db.query('SELECT COUNT(*) AS total_venues FROM venues');
    const [vendorMetrics] = await db.query('SELECT COUNT(*) AS total_vendors_registered FROM vendors');
    const [guestMetrics] = await db.query('SELECT COUNT(*) AS total_attendees FROM guests');

    res.json({
      success: true,
      data: {
        users: userMetrics[0],
        events: eventMetrics[0],
        venuesCount: venueMetrics[0].total_venues,
        vendorsCount: vendorMetrics[0].total_vendors_registered,
        attendeesCount: guestMetrics[0].total_attendees
      }
    });
  } catch (error) {
    console.error('Error fetching admin stats:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch admin stats.', error: error.message });
  }
};

// Get all users
exports.getAllUsers = async (req, res) => {
  try {
    const { role, status, search } = req.query;

    let sql = `
      SELECT id, name, email, phone, role, status, created_at,
        (SELECT COUNT(*) FROM events e WHERE e.organizer_id = users.id) AS events_count
      FROM users
      WHERE 1=1
    `;
    const params = [];

    if (role && role !== 'All') {
      sql += ' AND role = ?';
      params.push(role);
    }

    if (status && status !== 'All') {
      sql += ' AND status = ?';
      params.push(status);
    }

    if (search) {
      sql += ' AND (name LIKE ? OR email LIKE ? OR phone LIKE ?)';
      params.push(`%${search}%`, `%${search}%`, `%${search}%`);
    }

    sql += ' ORDER BY id DESC';

    const [users] = await db.query(sql, params);
    res.json({ success: true, count: users.length, data: users });
  } catch (error) {
    console.error('Error fetching users for admin:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch users.', error: error.message });
  }
};

// Toggle user status (active / inactive)
exports.toggleUserStatus = async (req, res) => {
  try {
    const { id } = req.params;

    if (parseInt(id, 10) === req.user.id) {
      return res.status(400).json({ success: false, message: 'You cannot deactivate your own admin account.' });
    }

    const [rows] = await db.query('SELECT status FROM users WHERE id = ?', [id]);
    if (rows.length === 0) {
      return res.status(404).json({ success: false, message: 'User not found.' });
    }

    const newStatus = rows[0].status === 'active' ? 'inactive' : 'active';
    await db.query('UPDATE users SET status = ? WHERE id = ?', [newStatus, id]);

    res.json({ success: true, message: `User status changed to ${newStatus}.`, newStatus });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to update user status.', error: error.message });
  }
};

// Change user role
exports.changeUserRole = async (req, res) => {
  try {
    const { id } = req.params;
    const { role } = req.body;

    const validRoles = ['admin', 'organizer', 'vendor', 'guest'];
    if (!validRoles.includes(role)) {
      return res.status(400).json({ success: false, message: 'Invalid role.' });
    }

    await db.query('UPDATE users SET role = ? WHERE id = ?', [role, id]);
    res.json({ success: true, message: `User role updated to ${role} successfully.` });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to update user role.', error: error.message });
  }
};

// Delete user
exports.deleteUser = async (req, res) => {
  try {
    const { id } = req.params;

    if (parseInt(id, 10) === req.user.id) {
      return res.status(400).json({ success: false, message: 'You cannot delete yourself.' });
    }

    await db.query('DELETE FROM users WHERE id = ?', [id]);
    res.json({ success: true, message: 'User deleted successfully.' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to delete user.', error: error.message });
  }
};

