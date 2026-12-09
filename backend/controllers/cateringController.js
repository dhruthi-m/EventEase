const db = require('../config/db');

// Get all catering service packages
exports.getAllPackages = async (req, res) => {
  try {
    const { dietary, search } = req.query;

    let sql = 'SELECT * FROM catering_services WHERE 1=1';
    const params = [];

    if (dietary && dietary !== 'All') {
      sql += ' AND dietary_option = ?';
      params.push(dietary);
    }

    if (search) {
      sql += ' AND (provider_name LIKE ? OR package_name LIKE ? OR menu_details LIKE ?)';
      params.push(`%${search}%`, `%${search}%`, `%${search}%`);
    }

    sql += ' ORDER BY provider_name ASC';

    const [packages] = await db.query(sql, params);
    res.json({ success: true, count: packages.length, data: packages });
  } catch (error) {
    console.error('Error fetching catering packages:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch catering packages.', error: error.message });
  }
};

// Add new catering service package
exports.createPackage = async (req, res) => {
  try {
    const { provider_name, package_name, menu_details, dietary_option, cost_per_person, contact_info } = req.body;

    if (!provider_name || !package_name || !menu_details || !cost_per_person) {
      return res.status(400).json({ success: false, message: 'Provider name, package name, menu details, and cost per person are required.' });
    }

    const [result] = await db.query(
      `INSERT INTO catering_services (provider_name, package_name, menu_details, dietary_option, cost_per_person, contact_info)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [provider_name.trim(), package_name.trim(), menu_details.trim(), dietary_option || 'Mixed Menu', cost_per_person, contact_info || '']
    );

    res.status(201).json({ success: true, message: 'Catering package created successfully!', packageId: result.insertId });
  } catch (error) {
    console.error('Error creating package:', error);
    res.status(500).json({ success: false, message: 'Failed to create catering package.', error: error.message });
  }
};

// Update catering service package
exports.updatePackage = async (req, res) => {
  try {
    const { id } = req.params;
    const { provider_name, package_name, menu_details, dietary_option, cost_per_person, contact_info } = req.body;

    const [existing] = await db.query('SELECT * FROM catering_services WHERE id = ?', [id]);
    if (existing.length === 0) {
      return res.status(404).json({ success: false, message: 'Catering package not found.' });
    }

    await db.query(
      `UPDATE catering_services SET 
        provider_name = ?, package_name = ?, menu_details = ?, dietary_option = ?, cost_per_person = ?, contact_info = ?
       WHERE id = ?`,
      [
        provider_name ?? existing[0].provider_name,
        package_name ?? existing[0].package_name,
        menu_details ?? existing[0].menu_details,
        dietary_option ?? existing[0].dietary_option,
        cost_per_person ?? existing[0].cost_per_person,
        contact_info ?? existing[0].contact_info,
        id
      ]
    );

    res.json({ success: true, message: 'Catering package updated successfully!' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to update catering package.', error: error.message });
  }
};

// Delete catering package
exports.deletePackage = async (req, res) => {
  try {
    const { id } = req.params;
    await db.query('DELETE FROM catering_services WHERE id = ?', [id]);
    res.json({ success: true, message: 'Catering package deleted successfully.' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to delete catering package.', error: error.message });
  }
};

// Get event catering assignments
exports.getEventCatering = async (req, res) => {
  try {
    const { event_id } = req.query;

    let sql = `
      SELECT ec.*, 
        e.name AS event_name, e.event_date,
        cs.provider_name, cs.package_name, cs.menu_details, cs.dietary_option, cs.cost_per_person, cs.contact_info
      FROM event_catering ec
      JOIN events e ON ec.event_id = e.id
      JOIN catering_services cs ON ec.catering_service_id = cs.id
      WHERE 1=1
    `;
    const params = [];

    if (event_id && event_id !== 'All') {
      sql += ' AND ec.event_id = ?';
      params.push(event_id);
    }

    sql += ' ORDER BY ec.created_at DESC';

    const [rows] = await db.query(sql, params);

    // Calculate total estimated catering cost across filtered records
    const totalEstimatedCost = rows.reduce((sum, r) => sum + parseFloat(r.total_estimated_cost || 0), 0);

    res.json({ success: true, count: rows.length, totalEstimatedCost, data: rows });
  } catch (error) {
    console.error('Error fetching event catering:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch event catering.', error: error.message });
  }
};

// Assign catering service to an event
exports.assignCateringToEvent = async (req, res) => {
  try {
    const { event_id, catering_service_id, expected_guest_count, special_requests, status = 'Pending' } = req.body;

    if (!event_id || !catering_service_id || !expected_guest_count) {
      return res.status(400).json({
        success: false,
        message: 'Event ID, Catering Service ID, and expected guest count are required.'
      });
    }

    // Look up package cost per person to calculate total automatically
    const [pkg] = await db.query('SELECT provider_name, package_name, cost_per_person FROM catering_services WHERE id = ?', [catering_service_id]);
    if (pkg.length === 0) {
      return res.status(404).json({ success: false, message: 'Selected catering service package not found.' });
    }

    const costPerPerson = parseFloat(pkg[0].cost_per_person);
    const guestCount = parseInt(expected_guest_count, 10);
    const totalEstimatedCost = (costPerPerson * guestCount).toFixed(2);

    const [result] = await db.query(
      `INSERT INTO event_catering (event_id, catering_service_id, expected_guest_count, total_estimated_cost, special_requests, status)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [event_id, catering_service_id, guestCount, totalEstimatedCost, special_requests || '', status]
    );

    // Also auto-track as an Expense in the budget module under 'Catering'
    await db.query(
      `INSERT INTO expenses (event_id, category, title, amount, expense_date, notes)
       VALUES (?, 'Catering', ?, ?, CURDATE(), ?)`,
      [
        event_id,
        `${pkg[0].provider_name} - ${pkg[0].package_name}`,
        totalEstimatedCost,
        `Auto-tracked catering budget for ${guestCount} guests at $${costPerPerson}/person`
      ]
    );

    res.status(201).json({
      success: true,
      message: 'Catering service assigned to event successfully!',
      assignmentId: result.insertId,
      totalEstimatedCost
    });
  } catch (error) {
    console.error('Error assigning catering:', error);
    res.status(500).json({ success: false, message: 'Failed to assign catering.', error: error.message });
  }
};

// Update event catering arrangement
exports.updateEventCatering = async (req, res) => {
  try {
    const { id } = req.params;
    const { expected_guest_count, special_requests, status, catering_service_id } = req.body;

    const [existing] = await db.query('SELECT * FROM event_catering WHERE id = ?', [id]);
    if (existing.length === 0) {
      return res.status(404).json({ success: false, message: 'Catering arrangement not found.' });
    }

    const current = existing[0];
    const serviceId = catering_service_id || current.catering_service_id;
    const guestCount = expected_guest_count !== undefined ? parseInt(expected_guest_count, 10) : current.expected_guest_count;

    // Recalculate cost
    const [pkg] = await db.query('SELECT cost_per_person FROM catering_services WHERE id = ?', [serviceId]);
    const costPerPerson = pkg.length > 0 ? parseFloat(pkg[0].cost_per_person) : 0;
    const totalEstimatedCost = (costPerPerson * guestCount).toFixed(2);

    await db.query(
      `UPDATE event_catering SET 
        catering_service_id = ?, expected_guest_count = ?, total_estimated_cost = ?, special_requests = ?, status = ?
       WHERE id = ?`,
      [
        serviceId,
        guestCount,
        totalEstimatedCost,
        special_requests ?? current.special_requests,
        status ?? current.status,
        id
      ]
    );

    res.json({ success: true, message: 'Catering arrangement updated successfully!', totalEstimatedCost });
  } catch (error) {
    console.error('Error updating catering arrangement:', error);
    res.status(500).json({ success: false, message: 'Failed to update catering arrangement.', error: error.message });
  }
};

// Delete catering arrangement
exports.deleteEventCatering = async (req, res) => {
  try {
    const { id } = req.params;
    await db.query('DELETE FROM event_catering WHERE id = ?', [id]);
    res.json({ success: true, message: 'Catering arrangement deleted successfully.' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to delete catering arrangement.', error: error.message });
  }
};

