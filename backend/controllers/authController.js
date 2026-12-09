const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const db = require('../config/db');

function generateToken(user) {
  return jwt.sign(
    {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      status: user.status
    },
    process.env.JWT_SECRET || 'eventease_super_secret_jwt_key_2026_secured',
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  );
}

// Register user
exports.register = async (req, res) => {
  try {
    const { name, email, phone, password, role } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ success: false, message: 'Name, email, and password are required.' });
    }

    if (password.length < 6) {
      return res.status(400).json({ success: false, message: 'Password must be at least 6 characters long.' });
    }

    // Check duplicate email
    const [existing] = await db.query('SELECT id FROM users WHERE email = ?', [email.trim().toLowerCase()]);
    if (existing.length > 0) {
      return res.status(409).json({ success: false, message: 'An account with this email already exists.' });
    }

    const validRoles = ['admin', 'organizer', 'vendor', 'guest'];
    const assignedRole = validRoles.includes(role) ? role : 'organizer';

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const [result] = await db.query(
      'INSERT INTO users (name, email, phone, password, role, status) VALUES (?, ?, ?, ?, ?, ?)',
      [name.trim(), email.trim().toLowerCase(), phone || null, hashedPassword, assignedRole, 'active']
    );

    const userId = result.insertId;

    // If role is vendor, also create a basic vendor profile entry linked to user
    if (assignedRole === 'vendor') {
      await db.query(
        'INSERT INTO vendors (user_id, name, category, contact_person, phone, email, availability_status) VALUES (?, ?, ?, ?, ?, ?, ?)',
        [userId, name, 'Other Services', name, phone || '', email.trim().toLowerCase(), 'available']
      );
    }

    const user = {
      id: userId,
      name: name.trim(),
      email: email.trim().toLowerCase(),
      phone: phone || null,
      role: assignedRole,
      status: 'active'
    };

    const token = generateToken(user);

    // Create a welcome notification
    await db.query(
      'INSERT INTO notifications (user_id, type, title, message) VALUES (?, ?, ?, ?)',
      [userId, 'welcome', 'Welcome to EventEase!', 'Your account has been created successfully. Start exploring features today.']
    );

    res.status(201).json({
      success: true,
      message: 'Registration successful!',
      token,
      user
    });
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({ success: false, message: 'Server error during registration.', error: error.message });
  }
};

// Login user
exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ success: false, message: 'Email and password are required.' });
    }

    const [rows] = await db.query(
      'SELECT id, name, email, phone, password, role, status FROM users WHERE email = ?',
      [email.trim().toLowerCase()]
    );

    if (rows.length === 0) {
      return res.status(401).json({ success: false, message: 'Invalid email or password.' });
    }

    const user = rows[0];

    if (user.status !== 'active') {
      return res.status(403).json({ success: false, message: 'Your account is deactivated. Please contact an administrator.' });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: 'Invalid email or password.' });
    }

    delete user.password;
    const token = generateToken(user);

    res.json({
      success: true,
      message: 'Login successful!',
      token,
      user
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ success: false, message: 'Server error during login.', error: error.message });
  }
};

// Current logged in user profile
exports.getMe = async (req, res) => {
  try {
    const [rows] = await db.query(
      'SELECT id, name, email, phone, role, status, created_at FROM users WHERE id = ?',
      [req.user.id]
    );

    if (rows.length === 0) {
      return res.status(404).json({ success: false, message: 'User not found.' });
    }

    res.json({ success: true, user: rows[0] });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error retrieving profile.', error: error.message });
  }
};

// Update profile
exports.updateProfile = async (req, res) => {
  try {
    const { name, phone } = req.body;
    if (!name) {
      return res.status(400).json({ success: false, message: 'Name is required.' });
    }

    await db.query('UPDATE users SET name = ?, phone = ? WHERE id = ?', [name.trim(), phone || null, req.user.id]);

    const [updated] = await db.query('SELECT id, name, email, phone, role, status FROM users WHERE id = ?', [req.user.id]);
    res.json({ success: true, message: 'Profile updated successfully!', user: updated[0] });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error updating profile.', error: error.message });
  }
};

