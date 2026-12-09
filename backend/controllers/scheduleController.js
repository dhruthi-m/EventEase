const db = require('../config/db');

// Get schedules with filters
exports.getAllSchedules = async (req, res) => {
  try {
    const { event_id, date, month, year } = req.query;

    let sql = `
      SELECT s.*, e.name AS event_name, e.category AS event_category,
             v.name AS venue_name
      FROM schedules s
      JOIN events e ON s.event_id = e.id
      LEFT JOIN venues v ON e.venue_id = v.id
      WHERE 1=1
    `;
    const params = [];

    if (event_id && event_id !== 'All') {
      sql += ' AND s.event_id = ?';
      params.push(event_id);
    }

    if (date) {
      sql += ' AND s.schedule_date = ?';
      params.push(date);
    }

    if (month && year) {
      sql += ' AND MONTH(s.schedule_date) = ? AND YEAR(s.schedule_date) = ?';
      params.push(month, year);
    }

    sql += ' ORDER BY s.schedule_date ASC, s.start_time ASC';

    const [schedules] = await db.query(sql, params);
    res.json({ success: true, count: schedules.length, data: schedules });
  } catch (error) {
    console.error('Error fetching schedules:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch schedules.', error: error.message });
  }
};

// Add schedule item with overlap prevention
exports.createSchedule = async (req, res) => {
  try {
    const { event_id, activity_title, description, schedule_date, start_time, end_time, location_or_stage } = req.body;

    if (!event_id || !activity_title || !schedule_date || !start_time || !end_time) {
      return res.status(400).json({
        success: false,
        message: 'Event, activity title, date, start time, and end time are required.'
      });
    }

    // Overlap prevention: check if another activity in the same event and location/stage overlaps
    if (location_or_stage) {
      const [conflicts] = await db.query(
        `SELECT id, activity_title, start_time, end_time 
         FROM schedules 
         WHERE event_id = ? 
           AND schedule_date = ? 
           AND location_or_stage = ?
           AND (
             (start_time <= ? AND end_time > ?) OR
             (start_time < ? AND end_time >= ?) OR
             (start_time >= ? AND end_time <= ?)
           )`,
        [event_id, schedule_date, location_or_stage, start_time, start_time, end_time, end_time, start_time, end_time]
      );

      if (conflicts.length > 0) {
        return res.status(409).json({
          success: false,
          message: `Schedule conflict: "${conflicts[0].activity_title}" is already scheduled at ${location_or_stage} between ${conflicts[0].start_time} and ${conflicts[0].end_time}.`
        });
      }
    }

    const [result] = await db.query(
      `INSERT INTO schedules (event_id, activity_title, description, schedule_date, start_time, end_time, location_or_stage)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [event_id, activity_title.trim(), description || '', schedule_date, start_time, end_time, location_or_stage || 'Main Stage']
    );

    res.status(201).json({ success: true, message: 'Activity scheduled successfully!', scheduleId: result.insertId });
  } catch (error) {
    console.error('Error creating schedule:', error);
    res.status(500).json({ success: false, message: 'Failed to create schedule.', error: error.message });
  }
};

// Update schedule item
exports.updateSchedule = async (req, res) => {
  try {
    const { id } = req.params;
    const { activity_title, description, schedule_date, start_time, end_time, location_or_stage } = req.body;

    const [existing] = await db.query('SELECT * FROM schedules WHERE id = ?', [id]);
    if (existing.length === 0) {
      return res.status(404).json({ success: false, message: 'Schedule item not found.' });
    }

    const current = existing[0];
    const sDate = schedule_date || current.schedule_date;
    const sStart = start_time || current.start_time;
    const sEnd = end_time || current.end_time;
    const sLoc = location_or_stage !== undefined ? location_or_stage : current.location_or_stage;

    // Check overlap excluding current
    if (sLoc) {
      const [conflicts] = await db.query(
        `SELECT id, activity_title FROM schedules 
         WHERE event_id = ? 
           AND schedule_date = ? 
           AND location_or_stage = ?
           AND id != ?
           AND (
             (start_time <= ? AND end_time > ?) OR
             (start_time < ? AND end_time >= ?) OR
             (start_time >= ? AND end_time <= ?)
           )`,
        [current.event_id, sDate, sLoc, id, sStart, sStart, sEnd, sEnd, sStart, sEnd]
      );

      if (conflicts.length > 0) {
        return res.status(409).json({
          success: false,
          message: `Schedule conflict: "${conflicts[0].activity_title}" conflicts at ${sLoc}.`
        });
      }
    }

    await db.query(
      `UPDATE schedules SET 
        activity_title = ?, description = ?, schedule_date = ?, start_time = ?, end_time = ?, location_or_stage = ?
       WHERE id = ?`,
      [
        activity_title ?? current.activity_title,
        description ?? current.description,
        sDate,
        sStart,
        sEnd,
        sLoc,
        id
      ]
    );

    res.json({ success: true, message: 'Schedule updated successfully!' });
  } catch (error) {
    console.error('Error updating schedule:', error);
    res.status(500).json({ success: false, message: 'Failed to update schedule.', error: error.message });
  }
};

// Delete schedule item
exports.deleteSchedule = async (req, res) => {
  try {
    const { id } = req.params;
    await db.query('DELETE FROM schedules WHERE id = ?', [id]);
    res.json({ success: true, message: 'Schedule activity deleted successfully.' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to delete schedule item.', error: error.message });
  }
};

