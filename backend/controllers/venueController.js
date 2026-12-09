const db = require('../config/db');

// Get all venues with search and filter
exports.getAllVenues = async (req, res) => {
  try {
    const { search, venue_type, min_capacity, availability } = req.query;

    let sql = 'SELECT * FROM venues WHERE 1=1';
    const params = [];

    if (search) {
      sql += ' AND (name LIKE ? OR location LIKE ? OR address LIKE ?)';
      params.push(`%${search}%`, `%${search}%`, `%${search}%`);
    }

    if (venue_type && venue_type !== 'All') {
      sql += ' AND venue_type = ?';
      params.push(venue_type);
    }

    if (min_capacity) {
      sql += ' AND capacity >= ?';
      params.push(parseInt(min_capacity, 10));
    }

    if (availability && availability !== 'All') {
      sql += ' AND availability_status = ?';
      params.push(availability);
    }

    sql += ' ORDER BY name ASC';

    const [venues] = await db.query(sql, params);
    res.json({ success: true, count: venues.length, data: venues });
  } catch (error) {
    console.error('Error fetching venues:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch venues.', error: error.message });
  }
};

// Get single venue
exports.getVenueById = async (req, res) => {
  try {
    const { id } = req.params;
    const [rows] = await db.query('SELECT * FROM venues WHERE id = ?', [id]);

    if (rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Venue not found.' });
    }

    const venue = rows[0];

    // Fetch upcoming bookings for this venue
    const [bookings] = await db.query(
      `SELECT id, name, event_date, start_time, end_time, status 
       FROM events 
       WHERE venue_id = ? AND status != 'Cancelled'
       ORDER BY event_date ASC`,
      [id]
    );

    venue.bookings = bookings;
    res.json({ success: true, data: venue });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to get venue.', error: error.message });
  }
};

// Check availability for a venue on date and time
exports.checkAvailability = async (req, res) => {
  try {
    const { venue_id, event_date, start_time, end_time, exclude_event_id } = req.query;

    if (!venue_id || !event_date || !start_time || !end_time) {
      return res.status(400).json({ success: false, message: 'Missing parameters for availability check.' });
    }

    let sql = `
      SELECT id, name, event_date, start_time, end_time 
      FROM events 
      WHERE venue_id = ? 
        AND event_date = ? 
        AND status != 'Cancelled'
        AND (
          (start_time <= ? AND end_time > ?) OR
          (start_time < ? AND end_time >= ?) OR
          (start_time >= ? AND end_time <= ?)
        )
    `;
    const params = [venue_id, event_date, start_time, start_time, end_time, end_time, start_time, end_time];

    if (exclude_event_id) {
      sql += ' AND id != ?';
      params.push(exclude_event_id);
    }

    const [conflicts] = await db.query(sql, params);

    res.json({
      success: true,
      available: conflicts.length === 0,
      conflicts
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to check availability.', error: error.message });
  }
};

// Add new venue
exports.createVenue = async (req, res) => {
  try {
    const { name, location, address, capacity, venue_type, rental_cost, contact_info, availability_status = 'available', image_url } = req.body;

    if (!name || !location || !address || !capacity || !venue_type) {
      return res.status(400).json({ success: false, message: 'Venue name, location, address, capacity, and type are required.' });
    }

    const [result] = await db.query(
      `INSERT INTO venues (name, location, address, capacity, venue_type, rental_cost, contact_info, availability_status, image_url)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        name.trim(),
        location.trim(),
        address.trim(),
        capacity,
        venue_type,
        rental_cost || 0.0,
        contact_info || '',
        availability_status,
        image_url || 'https://images.unsplash.com/photo-1519167758481-83f550bb49b3?auto=format&fit=crop&w=1200&q=80'
      ]
    );

    res.status(201).json({ success: true, message: 'Venue added successfully!', venueId: result.insertId });
  } catch (error) {
    console.error('Error creating venue:', error);
    res.status(500).json({ success: false, message: 'Failed to create venue.', error: error.message });
  }
};

// Edit venue
exports.updateVenue = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, location, address, capacity, venue_type, rental_cost, contact_info, availability_status, image_url } = req.body;

    const [existing] = await db.query('SELECT * FROM venues WHERE id = ?', [id]);
    if (existing.length === 0) {
      return res.status(404).json({ success: false, message: 'Venue not found.' });
    }

    await db.query(
      `UPDATE venues SET 
        name = ?, location = ?, address = ?, capacity = ?, venue_type = ?, rental_cost = ?, contact_info = ?, availability_status = ?, image_url = ?
       WHERE id = ?`,
      [
        name ?? existing[0].name,
        location ?? existing[0].location,
        address ?? existing[0].address,
        capacity ?? existing[0].capacity,
        venue_type ?? existing[0].venue_type,
        rental_cost ?? existing[0].rental_cost,
        contact_info ?? existing[0].contact_info,
        availability_status ?? existing[0].availability_status,
        image_url ?? existing[0].image_url,
        id
      ]
    );

    res.json({ success: true, message: 'Venue updated successfully!' });
  } catch (error) {
    console.error('Error updating venue:', error);
    res.status(500).json({ success: false, message: 'Failed to update venue.', error: error.message });
  }
};

// Delete venue
exports.deleteVenue = async (req, res) => {
  try {
    const { id } = req.params;
    await db.query('DELETE FROM venues WHERE id = ?', [id]);
    res.json({ success: true, message: 'Venue deleted successfully.' });
  } catch (error) {
    console.error('Error deleting venue:', error);
    res.status(500).json({ success: false, message: 'Failed to delete venue.', error: error.message });
  }
};

