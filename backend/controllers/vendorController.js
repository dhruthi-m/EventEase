const db = require('../config/db');

// Get all vendors with filters
exports.getAllVendors = async (req, res) => {
  try {
    const { search, category, availability } = req.query;

    let sql = `
      SELECT v.*, u.email AS user_email,
        (SELECT COUNT(*) FROM event_vendors ev WHERE ev.vendor_id = v.id) AS total_bookings
      FROM vendors v
      LEFT JOIN users u ON v.user_id = u.id
      WHERE 1=1
    `;
    const params = [];

    if (search) {
      sql += ' AND (v.name LIKE ? OR v.contact_person LIKE ? OR v.service_description LIKE ?)';
      params.push(`%${search}%`, `%${search}%`, `%${search}%`);
    }

    if (category && category !== 'All') {
      sql += ' AND v.category = ?';
      params.push(category);
    }

    if (availability && availability !== 'All') {
      sql += ' AND v.availability_status = ?';
      params.push(availability);
    }

    sql += ' ORDER BY v.name ASC';

    const [vendors] = await db.query(sql, params);
    res.json({ success: true, count: vendors.length, data: vendors });
  } catch (error) {
    console.error('Error fetching vendors:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch vendors.', error: error.message });
  }
};

// Get vendor by ID
exports.getVendorById = async (req, res) => {
  try {
    const { id } = req.params;
    const [rows] = await db.query('SELECT * FROM vendors WHERE id = ?', [id]);

    if (rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Vendor not found.' });
    }

    const vendor = rows[0];

    // Assigned bookings
    const [bookings] = await db.query(
      `SELECT ev.*, e.name AS event_name, e.event_date, e.start_time, e.end_time, e.status AS event_status,
              u.name AS organizer_name, u.phone AS organizer_phone, u.email AS organizer_email
       FROM event_vendors ev
       JOIN events e ON ev.event_id = e.id
       JOIN users u ON e.organizer_id = u.id
       WHERE ev.vendor_id = ?
       ORDER BY e.event_date ASC`,
      [id]
    );

    vendor.bookings = bookings;
    res.json({ success: true, data: vendor });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to retrieve vendor.', error: error.message });
  }
};

// Create vendor
exports.createVendor = async (req, res) => {
  try {
    const { name, category, contact_person, phone, email, address, service_description, pricing, availability_status = 'available' } = req.body;

    if (!name || !category || !contact_person || !phone || !email) {
      return res.status(400).json({ success: false, message: 'Name, category, contact person, phone, and email are required.' });
    }

    const [result] = await db.query(
      `INSERT INTO vendors (name, category, contact_person, phone, email, address, service_description, pricing, availability_status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [name.trim(), category, contact_person.trim(), phone.trim(), email.trim(), address || '', service_description || '', pricing || 0.0, availability_status]
    );

    res.status(201).json({ success: true, message: 'Vendor added successfully!', vendorId: result.insertId });
  } catch (error) {
    console.error('Error creating vendor:', error);
    res.status(500).json({ success: false, message: 'Failed to create vendor.', error: error.message });
  }
};

// Update vendor
exports.updateVendor = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, category, contact_person, phone, email, address, service_description, pricing, availability_status } = req.body;

    const [existing] = await db.query('SELECT * FROM vendors WHERE id = ?', [id]);
    if (existing.length === 0) {
      return res.status(404).json({ success: false, message: 'Vendor not found.' });
    }

    await db.query(
      `UPDATE vendors SET 
        name = ?, category = ?, contact_person = ?, phone = ?, email = ?, address = ?, service_description = ?, pricing = ?, availability_status = ?
       WHERE id = ?`,
      [
        name ?? existing[0].name,
        category ?? existing[0].category,
        contact_person ?? existing[0].contact_person,
        phone ?? existing[0].phone,
        email ?? existing[0].email,
        address ?? existing[0].address,
        service_description ?? existing[0].service_description,
        pricing ?? existing[0].pricing,
        availability_status ?? existing[0].availability_status,
        id
      ]
    );

    res.json({ success: true, message: 'Vendor updated successfully!' });
  } catch (error) {
    console.error('Error updating vendor:', error);
    res.status(500).json({ success: false, message: 'Failed to update vendor.', error: error.message });
  }
};

// Delete vendor
exports.deleteVendor = async (req, res) => {
  try {
    const { id } = req.params;
    await db.query('DELETE FROM vendors WHERE id = ?', [id]);
    res.json({ success: true, message: 'Vendor deleted successfully.' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to delete vendor.', error: error.message });
  }
};

// Assign vendor to an event
exports.assignVendorToEvent = async (req, res) => {
  try {
    const { event_id, vendor_id, service_notes, booking_cost, booking_status = 'Pending' } = req.body;

    if (!event_id || !vendor_id) {
      return res.status(400).json({ success: false, message: 'Event ID and Vendor ID are required.' });
    }

    // Check if vendor already assigned to this event
    const [existing] = await db.query(
      'SELECT id FROM event_vendors WHERE event_id = ? AND vendor_id = ?',
      [event_id, vendor_id]
    );

    if (existing.length > 0) {
      return res.status(409).json({ success: false, message: 'This vendor is already assigned to this event.' });
    }

    const [result] = await db.query(
      `INSERT INTO event_vendors (event_id, vendor_id, service_notes, booking_cost, booking_status)
       VALUES (?, ?, ?, ?, ?)`,
      [event_id, vendor_id, service_notes || '', booking_cost || 0.0, booking_status]
    );

    // If booking cost is specified, automatically add/track in event expenses as Vendor expense
    if (booking_cost && parseFloat(booking_cost) > 0) {
      const [vendorInfo] = await db.query('SELECT name FROM vendors WHERE id = ?', [vendor_id]);
      const vName = vendorInfo.length > 0 ? vendorInfo[0].name : 'Vendor';
      await db.query(
        `INSERT INTO expenses (event_id, category, title, amount, expense_date, notes)
         VALUES (?, 'Vendor', ?, ?, CURDATE(), ?)`,
        [event_id, `${vName} Booking`, booking_cost, `Auto-recorded vendor booking expense`]
      );
    }

    // Notify vendor user if vendor has linked account
    const [vendorRow] = await db.query('SELECT user_id, name FROM vendors WHERE id = ?', [vendor_id]);
    if (vendorRow.length > 0 && vendorRow[0].user_id) {
      await db.query(
        'INSERT INTO notifications (user_id, event_id, type, title, message) VALUES (?, ?, ?, ?, ?)',
        [vendorRow[0].user_id, event_id, 'booking_request', 'New Event Booking Request', `You have been requested for an event service booking.`]
      );
    }

    res.status(201).json({ success: true, message: 'Vendor assigned to event successfully!', bookingId: result.insertId });
  } catch (error) {
    console.error('Error assigning vendor:', error);
    res.status(500).json({ success: false, message: 'Failed to assign vendor.', error: error.message });
  }
};

// Update booking status (e.g. from Organizer or Vendor)
exports.updateBookingStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { booking_status, service_notes, booking_cost } = req.body;

    const [existing] = await db.query(
      `SELECT ev.*, e.organizer_id, e.name AS event_name, v.name AS vendor_name, v.user_id AS vendor_user_id 
       FROM event_vendors ev 
       JOIN events e ON ev.event_id = e.id
       JOIN vendors v ON ev.vendor_id = v.id
       WHERE ev.id = ?`,
      [id]
    );

    if (existing.length === 0) {
      return res.status(404).json({ success: false, message: 'Booking not found.' });
    }

    const booking = existing[0];

    await db.query(
      `UPDATE event_vendors SET 
        booking_status = ?, service_notes = ?, booking_cost = ? 
       WHERE id = ?`,
      [
        booking_status ?? booking.booking_status,
        service_notes ?? booking.service_notes,
        booking_cost ?? booking.booking_cost,
        id
      ]
    );

    // Notify organizer of vendor status change
    await db.query(
      'INSERT INTO notifications (user_id, event_id, type, title, message) VALUES (?, ?, ?, ?, ?)',
      [
        booking.organizer_id,
        booking.event_id,
        'vendor_status',
        `Vendor Booking ${booking_status}`,
        `Vendor "${booking.vendor_name}" status for "${booking.event_name}" is now ${booking_status}.`
      ]
    );

    res.json({ success: true, message: 'Booking status updated successfully!' });
  } catch (error) {
    console.error('Error updating booking status:', error);
    res.status(500).json({ success: false, message: 'Failed to update booking status.', error: error.message });
  }
};

// Remove vendor from event
exports.removeVendorFromEvent = async (req, res) => {
  try {
    const { id } = req.params;
    await db.query('DELETE FROM event_vendors WHERE id = ?', [id]);
    res.json({ success: true, message: 'Vendor unassigned from event successfully.' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to unassign vendor.', error: error.message });
  }
};

// Vendor Portal: get bookings for current logged in vendor
exports.getMyVendorBookings = async (req, res) => {
  try {
    const userId = req.user.id;

    // Find vendor record
    const [vendors] = await db.query('SELECT * FROM vendors WHERE user_id = ? OR email = ?', [userId, req.user.email]);
    if (vendors.length === 0) {
      return res.json({ success: true, vendor: null, bookings: [] });
    }

    const vendor = vendors[0];

    const [bookings] = await db.query(
      `SELECT ev.*, e.name AS event_name, e.category, e.event_date, e.start_time, e.end_time, e.status AS event_status,
              v.name AS venue_name, v.location AS venue_location,
              u.name AS organizer_name, u.email AS organizer_email, u.phone AS organizer_phone
       FROM event_vendors ev
       JOIN events e ON ev.event_id = e.id
       LEFT JOIN venues v ON e.venue_id = v.id
       JOIN users u ON e.organizer_id = u.id
       WHERE ev.vendor_id = ?
       ORDER BY e.event_date ASC`,
      [vendor.id]
    );

    res.json({ success: true, vendor, bookings });
  } catch (error) {
    console.error('Error fetching vendor bookings:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch vendor bookings.', error: error.message });
  }
};

