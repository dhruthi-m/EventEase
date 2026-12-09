const db = require('../config/db');

// Get all events with optional filters, search and sorting
exports.getAllEvents = async (req, res) => {
  try {
    const { search, category, status, sortBy = 'event_date', order = 'ASC', organizerOnly } = req.query;

    let sql = `
      SELECT 
        e.*,
        v.name AS venue_name,
        v.location AS venue_location,
        u.name AS organizer_name,
        (SELECT COUNT(*) FROM guests g WHERE g.event_id = e.id) AS guest_count,
        (SELECT COUNT(*) FROM tasks t WHERE t.event_id = e.id) AS total_tasks,
        (SELECT COUNT(*) FROM tasks t WHERE t.event_id = e.id AND t.status = 'Completed') AS completed_tasks,
        (SELECT COALESCE(SUM(amount), 0) FROM expenses ex WHERE ex.event_id = e.id) AS total_expenses
      FROM events e
      LEFT JOIN venues v ON e.venue_id = v.id
      LEFT JOIN users u ON e.organizer_id = u.id
      WHERE 1=1
    `;
    const params = [];

    // Filter by organizer if requested or if caller is organizer
    if (organizerOnly === 'true' && req.user) {
      sql += ' AND e.organizer_id = ?';
      params.push(req.user.id);
    }

    if (search) {
      sql += ' AND (e.name LIKE ? OR e.description LIKE ?)';
      params.push(`%${search}%`, `%${search}%`);
    }

    if (category && category !== 'All') {
      sql += ' AND e.category = ?';
      params.push(category);
    }

    if (status && status !== 'All') {
      sql += ' AND e.status = ?';
      params.push(status);
    }

    const allowedSort = ['event_date', 'name', 'budget', 'created_at'];
    const sortCol = allowedSort.includes(sortBy) ? `e.${sortBy}` : 'e.event_date';
    const sortDir = order.toUpperCase() === 'DESC' ? 'DESC' : 'ASC';

    sql += ` ORDER BY ${sortCol} ${sortDir}`;

    const [events] = await db.query(sql, params);
    res.json({ success: true, count: events.length, data: events });
  } catch (error) {
    console.error('Error fetching events:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch events.', error: error.message });
  }
};

// Get single event by ID with rich details
exports.getEventById = async (req, res) => {
  try {
    const { id } = req.params;

    const [events] = await db.query(
      `SELECT 
        e.*,
        v.name AS venue_name,
        v.location AS venue_location,
        v.address AS venue_address,
        v.capacity AS venue_capacity,
        v.rental_cost AS venue_rental_cost,
        u.name AS organizer_name,
        u.email AS organizer_email,
        u.phone AS organizer_phone
      FROM events e
      LEFT JOIN venues v ON e.venue_id = v.id
      LEFT JOIN users u ON e.organizer_id = u.id
      WHERE e.id = ?`,
      [id]
    );

    if (events.length === 0) {
      return res.status(404).json({ success: false, message: 'Event not found.' });
    }

    const event = events[0];

    // Fetch associated vendors
    const [vendors] = await db.query(
      `SELECT ev.*, v.name AS vendor_name, v.category, v.contact_person, v.phone, v.email, v.pricing
       FROM event_vendors ev
       JOIN vendors v ON ev.vendor_id = v.id
       WHERE ev.event_id = ?`,
      [id]
    );

    // Fetch catering arrangements
    const [catering] = await db.query(
      `SELECT ec.*, cs.provider_name, cs.package_name, cs.menu_details, cs.dietary_option, cs.cost_per_person
       FROM event_catering ec
       JOIN catering_services cs ON ec.catering_service_id = cs.id
       WHERE ec.event_id = ?`,
      [id]
    );

    // Fetch guest statistics
    const [guestStats] = await db.query(
      `SELECT 
        COUNT(*) AS total_guests,
        SUM(CASE WHEN attendance_status = 'Attending' THEN 1 ELSE 0 END) AS attending_count,
        SUM(CASE WHEN attendance_status = 'Registered' THEN 1 ELSE 0 END) AS registered_count,
        SUM(CASE WHEN attendance_status = 'Not Attending' THEN 1 ELSE 0 END) AS not_attending_count,
        SUM(CASE WHEN attendance_status = 'Invited' THEN 1 ELSE 0 END) AS invited_count
       FROM guests WHERE event_id = ?`,
      [id]
    );

    // Fetch total expenses
    const [expenses] = await db.query(
      `SELECT COALESCE(SUM(amount), 0) AS total_spent FROM expenses WHERE event_id = ?`,
      [id]
    );

    event.vendors = vendors;
    event.catering = catering;
    event.guestStats = guestStats[0];
    event.totalSpent = expenses[0].total_spent;
    event.remainingBudget = Math.max(0, parseFloat(event.budget) - parseFloat(event.totalSpent));

    res.json({ success: true, data: event });
  } catch (error) {
    console.error('Error fetching event details:', error);
    res.status(500).json({ success: false, message: 'Failed to retrieve event details.', error: error.message });
  }
};

// Create new event
exports.createEvent = async (req, res) => {
  try {
    const {
      name,
      description,
      category,
      event_date,
      start_time,
      end_time,
      venue_id,
      expected_guests,
      budget,
      image_url,
      status = 'Planning'
    } = req.body;

    if (!name || !category || !event_date || !start_time || !end_time) {
      return res.status(400).json({
        success: false,
        message: 'Event name, category, date, start time, and end time are required.'
      });
    }

    const organizer_id = req.user.id;

    // Venue conflict check: prevent double booking the same venue on the same date and overlapping time
    if (venue_id) {
      const [conflicts] = await db.query(
        `SELECT id, name FROM events 
         WHERE venue_id = ? 
           AND event_date = ? 
           AND status != 'Cancelled'
           AND (
             (start_time <= ? AND end_time > ?) OR
             (start_time < ? AND end_time >= ?) OR
             (start_time >= ? AND end_time <= ?)
           )`,
        [venue_id, event_date, start_time, start_time, end_time, end_time, start_time, end_time]
      );

      if (conflicts.length > 0) {
        return res.status(409).json({
          success: false,
          message: `Venue conflict: The selected venue is already booked for another event ('${conflicts[0].name}') on this date and time.`
        });
      }
    }

    const [result] = await db.query(
      `INSERT INTO events 
        (organizer_id, venue_id, name, description, category, event_date, start_time, end_time, expected_guests, budget, image_url, status) 
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        organizer_id,
        venue_id || null,
        name.trim(),
        description || '',
        category,
        event_date,
        start_time,
        end_time,
        expected_guests || 0,
        budget || 0.0,
        image_url || 'https://images.unsplash.com/photo-1511578314322-379afb476865?auto=format&fit=crop&w=1200&q=80',
        status
      ]
    );

    const eventId = result.insertId;

    // Create notification
    await db.query(
      'INSERT INTO notifications (user_id, event_id, type, title, message) VALUES (?, ?, ?, ?, ?)',
      [organizer_id, eventId, 'event_created', 'New Event Created', `You successfully created "${name.trim()}".`]
    );

    res.status(201).json({
      success: true,
      message: 'Event created successfully!',
      eventId
    });
  } catch (error) {
    console.error('Error creating event:', error);
    res.status(500).json({ success: false, message: 'Failed to create event.', error: error.message });
  }
};

// Update event
exports.updateEvent = async (req, res) => {
  try {
    const { id } = req.params;
    const {
      name,
      description,
      category,
      event_date,
      start_time,
      end_time,
      venue_id,
      expected_guests,
      budget,
      image_url,
      status
    } = req.body;

    // Verify event exists
    const [existing] = await db.query('SELECT * FROM events WHERE id = ?', [id]);
    if (existing.length === 0) {
      return res.status(404).json({ success: false, message: 'Event not found.' });
    }

    // Role check: Only organizer owner or admin can edit
    if (req.user.role !== 'admin' && existing[0].organizer_id !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Forbidden: You can only edit your own events.' });
    }

    // Venue conflict check excluding current event
    if (venue_id) {
      const [conflicts] = await db.query(
        `SELECT id, name FROM events 
         WHERE venue_id = ? 
           AND event_date = ? 
           AND id != ?
           AND status != 'Cancelled'
           AND (
             (start_time <= ? AND end_time > ?) OR
             (start_time < ? AND end_time >= ?) OR
             (start_time >= ? AND end_time <= ?)
           )`,
        [venue_id, event_date || existing[0].event_date, id, start_time || existing[0].start_time, start_time || existing[0].start_time, end_time || existing[0].end_time, end_time || existing[0].end_time, start_time || existing[0].start_time, end_time || existing[0].end_time]
      );

      if (conflicts.length > 0) {
        return res.status(409).json({
          success: false,
          message: `Venue conflict: The selected venue is already booked for '${conflicts[0].name}' at that time.`
        });
      }
    }

    await db.query(
      `UPDATE events SET 
        name = ?, description = ?, category = ?, event_date = ?, start_time = ?, end_time = ?, 
        venue_id = ?, expected_guests = ?, budget = ?, image_url = ?, status = ?
       WHERE id = ?`,
      [
        name ?? existing[0].name,
        description ?? existing[0].description,
        category ?? existing[0].category,
        event_date ?? existing[0].event_date,
        start_time ?? existing[0].start_time,
        end_time ?? existing[0].end_time,
        venue_id !== undefined ? (venue_id || null) : existing[0].venue_id,
        expected_guests ?? existing[0].expected_guests,
        budget ?? existing[0].budget,
        image_url ?? existing[0].image_url,
        status ?? existing[0].status,
        id
      ]
    );

    res.json({ success: true, message: 'Event updated successfully!' });
  } catch (error) {
    console.error('Error updating event:', error);
    res.status(500).json({ success: false, message: 'Failed to update event.', error: error.message });
  }
};

// Delete event
exports.deleteEvent = async (req, res) => {
  try {
    const { id } = req.params;

    const [existing] = await db.query('SELECT * FROM events WHERE id = ?', [id]);
    if (existing.length === 0) {
      return res.status(404).json({ success: false, message: 'Event not found.' });
    }

    if (req.user.role !== 'admin' && existing[0].organizer_id !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Forbidden: You can only delete your own events.' });
    }

    await db.query('DELETE FROM events WHERE id = ?', [id]);
    res.json({ success: true, message: 'Event deleted successfully.' });
  } catch (error) {
    console.error('Error deleting event:', error);
    res.status(500).json({ success: false, message: 'Failed to delete event.', error: error.message });
  }
};

// Dashboard Statistics for Organizers
exports.getDashboardStats = async (req, res) => {
  try {
    const userId = req.user.id;
    const isAdmin = req.user.role === 'admin';

    // Condition to view all if admin or own if organizer
    const filterSql = isAdmin ? '1=1' : 'organizer_id = ?';
    const filterParams = isAdmin ? [] : [userId];

    // Counts
    const [counts] = await db.query(
      `SELECT 
        COUNT(*) AS total_events,
        SUM(CASE WHEN status IN ('Upcoming', 'Planning') THEN 1 ELSE 0 END) AS upcoming_events,
        SUM(CASE WHEN status = 'Completed' THEN 1 ELSE 0 END) AS completed_events,
        SUM(CASE WHEN status = 'Cancelled' THEN 1 ELSE 0 END) AS cancelled_events
       FROM events WHERE ${filterSql}`,
      filterParams
    );

    // Total guests across events
    const [guestCount] = await db.query(
      `SELECT COUNT(*) AS total_guests 
       FROM guests g 
       JOIN events e ON g.event_id = e.id 
       WHERE ${isAdmin ? '1=1' : 'e.organizer_id = ?'}`,
      filterParams
    );

    // Pending tasks
    const [pendingTasks] = await db.query(
      `SELECT COUNT(*) AS pending_tasks 
       FROM tasks t 
       JOIN events e ON t.event_id = e.id 
       WHERE t.status != 'Completed' AND ${isAdmin ? '1=1' : 'e.organizer_id = ?'}`,
      filterParams
    );

    // Upcoming events cards (limit 4)
    const [upcomingCards] = await db.query(
      `SELECT e.id, e.name, e.category, e.event_date, e.start_time, e.end_time, e.status, e.image_url,
              v.name AS venue_name, v.location AS venue_location,
              (SELECT COUNT(*) FROM guests g WHERE g.event_id = e.id) AS guest_count
       FROM events e
       LEFT JOIN venues v ON e.venue_id = v.id
       WHERE ${filterSql}
       ORDER BY e.event_date ASC
       LIMIT 4`,
      filterParams
    );

    // Monthly event distribution for Recharts
    const [monthlyEvents] = await db.query(
      `SELECT 
        DATE_FORMAT(event_date, '%b') AS month,
        COUNT(*) AS events_count,
        SUM(CASE WHEN status = 'Completed' THEN 1 ELSE 0 END) AS completed_count
       FROM events
       WHERE ${filterSql}
       GROUP BY DATE_FORMAT(event_date, '%Y-%m'), DATE_FORMAT(event_date, '%b')
       ORDER BY MIN(event_date) ASC
       LIMIT 6`,
      filterParams
    );

    // Recent activity log (from notifications and recent events)
    const [recentNotifications] = await db.query(
      `SELECT id, type, title, message, created_at 
       FROM notifications 
       WHERE user_id = ? 
       ORDER BY created_at DESC 
       LIMIT 5`,
      [userId]
    );

    res.json({
      success: true,
      data: {
        totalEvents: counts[0].total_events || 0,
        upcomingEvents: counts[0].upcoming_events || 0,
        completedEvents: counts[0].completed_events || 0,
        cancelledEvents: counts[0].cancelled_events || 0,
        totalGuests: guestCount[0].total_guests || 0,
        pendingTasks: pendingTasks[0].pending_tasks || 0,
        upcomingCards,
        monthlyEvents: monthlyEvents.length > 0 ? monthlyEvents : [
          { month: 'Oct', events_count: 1, completed_count: 1 },
          { month: 'Nov', events_count: 2, completed_count: 0 },
          { month: 'Dec', events_count: 2, completed_count: 0 }
        ],
        recentActivity: recentNotifications
      }
    });
  } catch (error) {
    console.error('Error fetching dashboard stats:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch dashboard stats.', error: error.message });
  }
};

