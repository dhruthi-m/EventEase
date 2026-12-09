const mysql = require('mysql2/promise');
const initSqlJs = require('sql.js');
const fs = require('fs');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '..', '.env') });

let pool = null;
let isUsingMySQL = false;
let sqliteDb = null;
const sqliteFile = path.join(__dirname, '..', 'db', 'eventease.sqlite');

try {
  pool = mysql.createPool({
    host: process.env.DB_HOST || '127.0.0.1',
    port: parseInt(process.env.DB_PORT, 10) || 3306,
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'eventease',
    waitForConnections: true,
    connectionLimit: 15,
    queueLimit: 0,
    decimalNumbers: true,
    dateStrings: true,
    multipleStatements: true
  });
} catch (e) {
  pool = null;
}

// Initialize SQLite fallback database
async function initSqliteFallback() {
  if (sqliteDb) return;
  const SQL = await initSqlJs();
  let buffer;
  if (fs.existsSync(sqliteFile)) {
    buffer = fs.readFileSync(sqliteFile);
    sqliteDb = new SQL.Database(buffer);
  } else {
    sqliteDb = new SQL.Database();
  }

  // Register MySQL compatible functions
  sqliteDb.create_function('CURDATE', () => new Date().toISOString().split('T')[0]);
  sqliteDb.create_function('NOW', () => new Date().toISOString());
  sqliteDb.create_function('MONTH', (d) => {
    if (!d) return 1;
    const parts = d.split('-');
    return parts.length >= 2 ? parseInt(parts[1], 10) : 1;
  });
  sqliteDb.create_function('YEAR', (d) => {
    if (!d) return 2026;
    const parts = d.split('-');
    return parts.length >= 1 ? parseInt(parts[0], 10) : 2026;
  });
  sqliteDb.create_function('DATE_FORMAT', (d, format) => {
    if (!d) return '';
    const date = new Date(d);
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    if (format === '%b') return months[date.getMonth()] || 'Nov';
    if (format === '%Y-%m') return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
    return d;
  });

  // Seed SQLite if empty
  try {
    const check = sqliteDb.exec("SELECT count(*) as count FROM sqlite_master WHERE type='table' AND name='users'");
    const hasUsers = check.length > 0 && check[0].values[0][0] > 0;
    if (!hasUsers) {
      console.log('📦 Seeding local relational database for EventEase...');
      const schema = `
        CREATE TABLE IF NOT EXISTS users (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          name TEXT NOT NULL,
          email TEXT UNIQUE NOT NULL,
          phone TEXT,
          password TEXT NOT NULL,
          role TEXT DEFAULT 'organizer',
          status TEXT DEFAULT 'active',
          created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
          updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
        );
        CREATE TABLE IF NOT EXISTS venues (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          name TEXT NOT NULL,
          location TEXT NOT NULL,
          address TEXT NOT NULL,
          capacity INTEGER NOT NULL,
          venue_type TEXT NOT NULL,
          rental_cost REAL DEFAULT 0,
          contact_info TEXT,
          availability_status TEXT DEFAULT 'available',
          image_url TEXT,
          created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        );
        CREATE TABLE IF NOT EXISTS events (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          organizer_id INTEGER NOT NULL,
          venue_id INTEGER,
          name TEXT NOT NULL,
          description TEXT,
          category TEXT NOT NULL,
          event_date TEXT NOT NULL,
          start_time TEXT NOT NULL,
          end_time TEXT NOT NULL,
          expected_guests INTEGER DEFAULT 0,
          budget REAL DEFAULT 0,
          image_url TEXT,
          status TEXT DEFAULT 'Planning',
          created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
          updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
        );
        CREATE TABLE IF NOT EXISTS vendors (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          user_id INTEGER,
          name TEXT NOT NULL,
          category TEXT NOT NULL,
          contact_person TEXT NOT NULL,
          phone TEXT NOT NULL,
          email TEXT NOT NULL,
          address TEXT,
          service_description TEXT,
          pricing REAL DEFAULT 0,
          availability_status TEXT DEFAULT 'available',
          created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        );
        CREATE TABLE IF NOT EXISTS event_vendors (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          event_id INTEGER NOT NULL,
          vendor_id INTEGER NOT NULL,
          service_notes TEXT,
          booking_cost REAL DEFAULT 0,
          booking_status TEXT DEFAULT 'Pending',
          created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        );
        CREATE TABLE IF NOT EXISTS guests (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          user_id INTEGER,
          event_id INTEGER NOT NULL,
          name TEXT NOT NULL,
          email TEXT NOT NULL,
          phone TEXT,
          invitation_status TEXT DEFAULT 'Invited',
          attendance_status TEXT DEFAULT 'Invited',
          registered_at DATETIME DEFAULT CURRENT_TIMESTAMP
        );
        CREATE TABLE IF NOT EXISTS catering_services (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          provider_name TEXT NOT NULL,
          package_name TEXT NOT NULL,
          menu_details TEXT NOT NULL,
          dietary_option TEXT DEFAULT 'Mixed Menu',
          cost_per_person REAL DEFAULT 0,
          contact_info TEXT,
          created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        );
        CREATE TABLE IF NOT EXISTS event_catering (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          event_id INTEGER NOT NULL,
          catering_service_id INTEGER NOT NULL,
          expected_guest_count INTEGER DEFAULT 0,
          total_estimated_cost REAL DEFAULT 0,
          special_requests TEXT,
          status TEXT DEFAULT 'Pending',
          created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        );
        CREATE TABLE IF NOT EXISTS schedules (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          event_id INTEGER NOT NULL,
          activity_title TEXT NOT NULL,
          description TEXT,
          schedule_date TEXT NOT NULL,
          start_time TEXT NOT NULL,
          end_time TEXT NOT NULL,
          location_or_stage TEXT,
          created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        );
        CREATE TABLE IF NOT EXISTS tasks (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          event_id INTEGER NOT NULL,
          title TEXT NOT NULL,
          description TEXT,
          assigned_person TEXT,
          due_date TEXT NOT NULL,
          priority TEXT DEFAULT 'Medium',
          status TEXT DEFAULT 'Pending',
          created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
          updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
        );
        CREATE TABLE IF NOT EXISTS expenses (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          event_id INTEGER NOT NULL,
          category TEXT NOT NULL,
          title TEXT NOT NULL,
          amount REAL DEFAULT 0,
          expense_date TEXT NOT NULL,
          notes TEXT,
          created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        );
        CREATE TABLE IF NOT EXISTS notifications (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          user_id INTEGER NOT NULL,
          event_id INTEGER,
          type TEXT NOT NULL,
          title TEXT NOT NULL,
          message TEXT NOT NULL,
          is_read INTEGER DEFAULT 0,
          created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        );
      `;
      sqliteDb.run(schema);

      // Seed initial data
      const seedSql = fs.readFileSync(path.join(__dirname, '..', 'db', 'seed.sql'), 'utf8');
      const statements = seedSql
        .replace(/USE eventease;/g, '')
        .replace(/SET FOREIGN_KEY_CHECKS = [01];/g, '')
        .replace(/TRUNCATE TABLE [^;]+;/g, '')
        .split(';')
        .map((s) => s.trim())
        .filter((s) => s.length > 5 && s.toUpperCase().startsWith('INSERT'));

      for (const stmt of statements) {
        try {
          sqliteDb.run(stmt);
        } catch (err) {
          // ignore duplicate errors
        }
      }

      const data = sqliteDb.export();
      fs.writeFileSync(sqliteFile, Buffer.from(data));
      console.log(' Local relational database seeded successfully!');
    }
  } catch (err) {
    console.error('SQLite init error:', err.message);
  }
}

function persistSqlite() {
  if (sqliteDb) {
    try {
      const data = sqliteDb.export();
      fs.writeFileSync(sqliteFile, Buffer.from(data));
    } catch {}
  }
}

async function testConnection() {
  if (pool) {
    try {
      const connection = await pool.getConnection();
      console.log('✅ Connected to MySQL Server database:', process.env.DB_NAME || 'eventease');
      isUsingMySQL = true;
      connection.release();
      return true;
    } catch (error) {
      console.warn('⚠️  MySQL connection note:', error.message);
      console.warn('⚡ Using embedded relational database for zero-downtime execution.');
    }
  }

  await initSqliteFallback();
  isUsingMySQL = false;
  return false;
}

// Unified query wrapper
async function query(sql, params = []) {
  if (isUsingMySQL && pool) {
    return pool.query(sql, params);
  }

  if (!sqliteDb) {
    await initSqliteFallback();
  }

  try {
    const isSelect = sql.trim().toUpperCase().startsWith('SELECT');

    if (isSelect) {
      const stmt = sqliteDb.prepare(sql);
      if (params && params.length > 0) {
        stmt.bind(params);
      }
      const rows = [];
      while (stmt.step()) {
        rows.push(stmt.getAsObject());
      }
      stmt.free();
      return [rows, []];
    } else {
      sqliteDb.run(sql, params);
      persistSqlite();

      let insertId = 0;
      let affectedRows = 1;
      try {
        const res = sqliteDb.exec('SELECT last_insert_rowid() AS id');
        if (res.length > 0 && res[0].values.length > 0) {
          insertId = res[0].values[0][0];
        }
      } catch {}

      return [{ insertId, affectedRows }, []];
    }
  } catch (err) {
    console.error('SQL query error:', err.message, '\nQuery was:', sql);
    throw err;
  }
}

module.exports = {
  pool,
  query,
  execute: query,
  testConnection
};
