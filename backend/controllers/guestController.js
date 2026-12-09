const db = require('../config/db');

// Get guests with filters
exports.getAllGuests = async (req, res) => {
  try {
    const { event_id, search, attendance_status } = req.query;

    let sql = `
      SELECT g.*, e.name AS event_name, e.event_date
      FROM guests g
      JOIN events e ON g.event_id = e.id
      WHERE 1=1
    `;
    const params = [];

    if (event_id && event_id !== 'All') {
      sql += ' AND g.event_id = ?';
      params.push(event_id);
    }

    if (search) {
      sql += ' AND (g.name LIKE ? OR g.email LIKE ? OR g.phone LIKE ?)';
      params.push(`%${search}%`, `%${search}%`, `%${search}%`);
    }

    if (attendance_status && attendance_status !== 'All') {
      sql += ' AND g.attendance_status = ?';
      params.push(attendance_status);
    }

    sql += ' ORDER BY g.registered_at DESC';

    const [guests] = await db.query(sql, params);

    // Guest summary stats
    const [stats] = await db.query(
      `SELECT 
        COUNT(*) AS total,
        SUM(CASE WHEN attendance_status = 'Attending' THEN 1 ELSE 0 END) AS attending,
        SUM(CASE WHEN attendance_status = 'Registered' THEN 1 ELSE 0 END) AS registered,
        SUM(CASE WHEN attendance_status = 'Invited' THEN 1 ELSE 0 END) AS invited,
        SUM(CASE WHEN attendance_status = 'Not Attending' THEN 1 ELSE 0 END) AS not_attending
       FROM guests g
       ${event_id && event_id !== 'All' ? 'WHERE g.event_id = ?' : ''}`,
      event_id && event_id !== 'All' ? [event_id] : []
    );

    res.json({ success: true, count: guests.length, stats: stats[0], data: guests });
  } catch (error) {
    console.error('Error fetching guests:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch guests.', error: error.message });
  }
};

// Add guest manually
exports.createGuest = async (req, res) => {
  try {
    const { event_id, name, email, phone, invitation_status = 'Invited', attendance_status = 'Invited' } = req.body;

    if (!event_id || !name || !email) {
      return res.status(400).json({ success: false, message: 'Event, guest name, and email are required.' });
    }

    // Check if guest already registered for this event
    const [existing] = await db.query(
      'SELECT id FROM guests WHERE event_id = ? AND email = ?',
      [event_id, email.trim().toLowerCase()]
    );

    if (existing.length > 0) {
      return res.status(409).json({ success: false, message: 'This guest is already registered for this event.' });
    }

    const [result] = await db.query(
      `INSERT INTO guests (event_id, name, email, phone, invitation_status, attendance_status)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [event_id, name.trim(), email.trim().toLowerCase(), phone || null, invitation_status, attendance_status]
    );

    res.status(201).json({ success: true, message: 'Guest added successfully!', guestId: result.insertId });
  } catch (error) {
    console.error('Error creating guest:', error);
    res.status(500).json({ success: false, message: 'Failed to add guest.', error: error.message });
  }
};

// Update guest details
exports.updateGuest = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, email, phone, invitation_status, attendance_status } = req.body;

    const [existing] = await db.query('SELECT * FROM guests WHERE id = ?', [id]);
    if (existing.length === 0) {
      return res.status(404).json({ success: false, message: 'Guest record not found.' });
    }

    await db.query(
      `UPDATE guests SET 
        name = ?, email = ?, phone = ?, invitation_status = ?, attendance_status = ? 
       WHERE id = ?`,
      [
        name ?? existing[0].name,
        email ? email.trim().toLowerCase() : existing[0].email,
        phone !== undefined ? phone : existing[0].phone,
        invitation_status ?? existing[0].invitation_status,
        attendance_status ?? existing[0].attendance_status,
        id
      ]
    );

    res.json({ success: true, message: 'Guest details updated successfully!' });
  } catch (error) {
    console.error('Error updating guest:', error);
    res.status(500).json({ success: false, message: 'Failed to update guest.', error: error.message });
  }
};

// Remove guest
exports.deleteGuest = async (req, res) => {
  try {
    const { id } = req.params;
    await db.query('DELETE FROM guests WHERE id = ?', [id]);
    res.json({ success: true, message: 'Guest removed successfully.' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to remove guest.', error: error.message });
  }
};

// Guest Portal: Register self for an event
exports.registerSelfForEvent = async (req, res) => {
  try {
    const { event_id } = req.body;
    const userId = req.user ? req.user.id : null;
    const userName = req.user ? req.user.name : req.body.name;
    const userEmail = req.user ? req.user.email : req.body.email;
    const userPhone = req.user ? req.user.phone : req.body.phone;

    if (!event_id || !userName || !userEmail) {
      return res.status(400).json({ success: false, message: 'Event ID, name, and email are required.' });
    }

    // Check existing registration
    const [existing] = await db.query(
      'SELECT id FROM guests WHERE event_id = ? AND (email = ? OR (user_id IS NOT NULL AND user_id = ?))',
      [event_id, userEmail.trim().toLowerCase(), userId]
    );

    if (existing.length > 0) {
      return res.status(409).json({ success: false, message: 'You are already registered for this event.' });
    }

    // Check event capacity
    const [eventRows] = await db.query(
      `SELECT e.id, e.name, e.expected_guests, e.organizer_id,
              (SELECT COUNT(*) FROM guests g WHERE g.event_id = e.id) AS current_guests
       FROM events e WHERE e.id = ?`,
      [event_id]
    );

    if (eventRows.length === 0) {
      return res.status(404).json({ success: false, message: 'Event not found.' });
    }

    const event = eventRows[0];

    const [result] = await db.query(
      `INSERT INTO guests (user_id, event_id, name, email, phone, invitation_status, attendance_status)
       VALUES (?, ?, ?, ?, ?, 'Registered', 'Attending')`,
      [userId, event_id, userName.trim(), userEmail.trim().toLowerCase(), userPhone || null]
    );

    // Notify organizer
    await db.query(
      'INSERT INTO notifications (user_id, event_id, type, title, message) VALUES (?, ?, ?, ?, ?)',
      [
        event.organizer_id,
        event_id,
        'registration',
        'New Guest Registration',
        `${userName.trim()} has registered for "${event.name}".`
      ]
    );

    // Notify guest if authenticated
    if (userId) {
      await db.query(
        'INSERT INTO notifications (user_id, event_id, type, title, message) VALUES (?, ?, ?, ?, ?)',
        [
          userId,
          event_id,
          'event_reminder',
          'Registration Confirmed',
          `You have successfully registered for "${event.name}".`
        ]
      );
    }

    res.status(201).json({
      success: true,
      message: 'Registration confirmed! We look forward to seeing you there.',
      registrationId: result.insertId
    });
  } catch (error) {
    console.error('Error registering for event:', error);
    res.status(500).json({ success: false, message: 'Registration failed.', error: error.message });
  }
};

// Guest Portal: Get all events current guest is registered for
exports.getMyRegistrations = async (req, res) => {
  try {
    const userId = req.user.id;
    const userEmail = req.user.email;

    const [registrations] = await db.query(
      `SELECT g.id AS registration_id, g.attendance_status, g.registered_at,
              e.id AS event_id, e.name AS event_name, e.category, e.event_date, e.start_time, e.end_time, e.status AS event_status, e.image_url,
              v.name AS venue_name, v.location AS venue_location, v.address AS venue_address
       FROM guests g
       JOIN events e ON g.event_id = e.id
       LEFT JOIN venues v ON e.venue_id = v.id
       WHERE g.user_id = ? OR g.email = ?
       ORDER BY e.event_date ASC`,
      [userId, userEmail]
    );

    res.json({ success: true, count: registrations.length, data: registrations });
  } catch (error) {
    console.error('Error fetching guest registrations:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch registered events.', error: error.message });
  }
};

// Guest Portal: Cancel registration
exports.cancelMyRegistration = async (req, res) => {
  try {
    const { registration_id } = req.params;
    const userId = req.user.id;
    const userEmail = req.user.email;

    const [existing] = await db.query(
      'SELECT id FROM guests WHERE id = ? AND (user_id = ? OR email = ?)',
      [registration_id, userId, userEmail]
    );

    if (existing.length === 0) {
      return res.status(404).json({ success: false, message: 'Registration not found or unauthorized.' });
    }

    await db.query('UPDATE guests SET attendance_status = "Not Attending" WHERE id = ?', [registration_id]);
    res.json({ success: true, message: 'Registration cancelled successfully.' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to cancel registration.', error: error.message });
  }
};

