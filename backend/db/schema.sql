-- EventEase Database Schema
CREATE DATABASE IF NOT EXISTS eventease;
USE eventease;

-- 1. users
CREATE TABLE IF NOT EXISTS users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  email VARCHAR(255) UNIQUE NOT NULL,
  phone VARCHAR(50),
  password VARCHAR(255) NOT NULL,
  role ENUM('admin', 'organizer', 'vendor', 'guest') DEFAULT 'organizer',
  status ENUM('active', 'inactive') DEFAULT 'active',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- 2. venues
CREATE TABLE IF NOT EXISTS venues (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  location VARCHAR(255) NOT NULL,
  address TEXT NOT NULL,
  capacity INT NOT NULL,
  venue_type VARCHAR(100) NOT NULL,
  rental_cost DECIMAL(10,2) NOT NULL DEFAULT 0.00,
  contact_info VARCHAR(255),
  availability_status ENUM('available', 'booked', 'maintenance') DEFAULT 'available',
  image_url TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 3. events
CREATE TABLE IF NOT EXISTS events (
  id INT AUTO_INCREMENT PRIMARY KEY,
  organizer_id INT NOT NULL,
  venue_id INT NULL,
  name VARCHAR(255) NOT NULL,
  description TEXT,
  category ENUM('College Events', 'Birthday Parties', 'Weddings', 'Corporate Events', 'Conferences', 'Cultural Events', 'Other') NOT NULL,
  event_date DATE NOT NULL,
  start_time TIME NOT NULL,
  end_time TIME NOT NULL,
  expected_guests INT DEFAULT 0,
  budget DECIMAL(12,2) DEFAULT 0.00,
  image_url TEXT,
  status ENUM('Planning', 'Upcoming', 'Ongoing', 'Completed', 'Cancelled') DEFAULT 'Planning',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (organizer_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (venue_id) REFERENCES venues(id) ON DELETE SET NULL
);

-- 4. vendors
CREATE TABLE IF NOT EXISTS vendors (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NULL,
  name VARCHAR(255) NOT NULL,
  category ENUM('Photography', 'Decoration', 'Sound and Lighting', 'Entertainment', 'Transportation', 'Equipment Rental', 'Other Services') NOT NULL,
  contact_person VARCHAR(255) NOT NULL,
  phone VARCHAR(50) NOT NULL,
  email VARCHAR(255) NOT NULL,
  address TEXT,
  service_description TEXT,
  pricing DECIMAL(10,2) DEFAULT 0.00,
  availability_status ENUM('available', 'busy', 'unavailable') DEFAULT 'available',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
);

-- 5. event_vendors
CREATE TABLE IF NOT EXISTS event_vendors (
  id INT AUTO_INCREMENT PRIMARY KEY,
  event_id INT NOT NULL,
  vendor_id INT NOT NULL,
  service_notes TEXT,
  booking_cost DECIMAL(10,2) DEFAULT 0.00,
  booking_status ENUM('Pending', 'Confirmed', 'Completed', 'Cancelled') DEFAULT 'Pending',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (event_id) REFERENCES events(id) ON DELETE CASCADE,
  FOREIGN KEY (vendor_id) REFERENCES vendors(id) ON DELETE CASCADE
);

-- 6. guests
CREATE TABLE IF NOT EXISTS guests (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NULL,
  event_id INT NOT NULL,
  name VARCHAR(255) NOT NULL,
  email VARCHAR(255) NOT NULL,
  phone VARCHAR(50),
  invitation_status ENUM('Invited', 'Registered', 'Attending', 'Not Attending') DEFAULT 'Invited',
  attendance_status ENUM('Invited', 'Registered', 'Attending', 'Not Attending') DEFAULT 'Invited',
  registered_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL,
  FOREIGN KEY (event_id) REFERENCES events(id) ON DELETE CASCADE
);

-- 7. catering_services
CREATE TABLE IF NOT EXISTS catering_services (
  id INT AUTO_INCREMENT PRIMARY KEY,
  provider_name VARCHAR(255) NOT NULL,
  package_name VARCHAR(255) NOT NULL,
  menu_details TEXT NOT NULL,
  dietary_option ENUM('Vegetarian', 'Non-Vegetarian', 'Vegan', 'Mixed Menu') DEFAULT 'Mixed Menu',
  cost_per_person DECIMAL(10,2) NOT NULL DEFAULT 0.00,
  contact_info VARCHAR(255),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 8. event_catering
CREATE TABLE IF NOT EXISTS event_catering (
  id INT AUTO_INCREMENT PRIMARY KEY,
  event_id INT NOT NULL,
  catering_service_id INT NOT NULL,
  expected_guest_count INT NOT NULL DEFAULT 0,
  total_estimated_cost DECIMAL(12,2) NOT NULL DEFAULT 0.00,
  special_requests TEXT,
  status ENUM('Pending', 'Confirmed', 'Completed', 'Cancelled') DEFAULT 'Pending',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (event_id) REFERENCES events(id) ON DELETE CASCADE,
  FOREIGN KEY (catering_service_id) REFERENCES catering_services(id) ON DELETE CASCADE
);

-- 9. schedules
CREATE TABLE IF NOT EXISTS schedules (
  id INT AUTO_INCREMENT PRIMARY KEY,
  event_id INT NOT NULL,
  activity_title VARCHAR(255) NOT NULL,
  description TEXT,
  schedule_date DATE NOT NULL,
  start_time TIME NOT NULL,
  end_time TIME NOT NULL,
  location_or_stage VARCHAR(255),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (event_id) REFERENCES events(id) ON DELETE CASCADE
);

-- 10. tasks
CREATE TABLE IF NOT EXISTS tasks (
  id INT AUTO_INCREMENT PRIMARY KEY,
  event_id INT NOT NULL,
  title VARCHAR(255) NOT NULL,
  description TEXT,
  assigned_person VARCHAR(255),
  due_date DATE NOT NULL,
  priority ENUM('Low', 'Medium', 'High') DEFAULT 'Medium',
  status ENUM('Pending', 'In Progress', 'Completed') DEFAULT 'Pending',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (event_id) REFERENCES events(id) ON DELETE CASCADE
);

-- 11. expenses
CREATE TABLE IF NOT EXISTS expenses (
  id INT AUTO_INCREMENT PRIMARY KEY,
  event_id INT NOT NULL,
  category ENUM('Venue', 'Catering', 'Vendor', 'Decoration', 'Marketing', 'Logistics', 'Other') NOT NULL,
  title VARCHAR(255) NOT NULL,
  amount DECIMAL(10,2) NOT NULL DEFAULT 0.00,
  expense_date DATE NOT NULL,
  notes TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (event_id) REFERENCES events(id) ON DELETE CASCADE
);

-- 12. notifications
CREATE TABLE IF NOT EXISTS notifications (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  event_id INT NULL,
  type VARCHAR(50) NOT NULL,
  title VARCHAR(255) NOT NULL,
  message TEXT NOT NULL,
  is_read BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (event_id) REFERENCES events(id) ON DELETE SET NULL
);

