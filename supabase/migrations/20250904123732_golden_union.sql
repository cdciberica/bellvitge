-- Expense Control Application - MySQL Schema
-- Created: 2025
-- Description: Complete database schema for expense tracking with role-based access

-- Set charset and collation
SET NAMES utf8mb4 COLLATE utf8mb4_unicode_ci;
SET CHARACTER SET utf8mb4;

-- Create database (optional - run manually if needed)
-- CREATE DATABASE IF NOT EXISTS expense_control_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
-- USE expense_control_db;

-- Drop tables in correct order (for clean reinstall)
SET FOREIGN_KEY_CHECKS = 0;
DROP TABLE IF EXISTS charge_logs;
DROP TABLE IF EXISTS charges;
DROP TABLE IF EXISTS daily_control;
DROP TABLE IF EXISTS daily_allowances;
DROP TABLE IF EXISTS weekly_sheets;
DROP TABLE IF EXISTS therapist_users;
DROP TABLE IF EXISTS charge_types;
DROP TABLE IF EXISTS controllers;
DROP TABLE IF EXISTS users;
DROP TABLE IF EXISTS therapists;
DROP TABLE IF EXISTS admins;
SET FOREIGN_KEY_CHECKS = 1;

-- Create admins table
CREATE TABLE admins (
  id VARCHAR(36) PRIMARY KEY DEFAULT (UUID()),
  username VARCHAR(50) UNIQUE NOT NULL,
  email VARCHAR(255) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_admin_email (email),
  INDEX idx_admin_username (username)
) ENGINE=InnoDB CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- Create therapists table
CREATE TABLE therapists (
  id VARCHAR(36) PRIMARY KEY DEFAULT (UUID()),
  name VARCHAR(100) NOT NULL,
  surname VARCHAR(100) NOT NULL,
  email VARCHAR(255) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_therapist_email (email),
  INDEX idx_therapist_name (name, surname)
) ENGINE=InnoDB CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- Create users table (before controllers due to potential FK)
CREATE TABLE users (
  id VARCHAR(36) PRIMARY KEY DEFAULT (UUID()),
  name VARCHAR(100) NOT NULL,
  surname VARCHAR(100) NOT NULL,
  mobile VARCHAR(20),
  email VARCHAR(255) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  controller_id VARCHAR(36) NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_user_email (email),
  INDEX idx_user_controller (controller_id),
  INDEX idx_user_name (name, surname)
) ENGINE=InnoDB CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- Create controllers table
CREATE TABLE controllers (
  id VARCHAR(36) PRIMARY KEY DEFAULT (UUID()),
  name VARCHAR(100) NOT NULL,
  surname VARCHAR(100) NOT NULL,
  mobile VARCHAR(20),
  email VARCHAR(255) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  user_id VARCHAR(36) NULL,
  signoff_code VARCHAR(20) UNIQUE NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_controller_email (email),
  INDEX idx_controller_signoff (signoff_code),
  INDEX idx_controller_user (user_id),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
) ENGINE=InnoDB CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- Add foreign key constraint to users table
ALTER TABLE users 
ADD CONSTRAINT fk_users_controller 
FOREIGN KEY (controller_id) REFERENCES controllers(id) ON DELETE SET NULL;

-- Create therapist_users junction table
CREATE TABLE therapist_users (
  therapist_id VARCHAR(36) NOT NULL,
  user_id VARCHAR(36) NOT NULL,
  assigned_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (therapist_id, user_id),
  FOREIGN KEY (therapist_id) REFERENCES therapists(id) ON DELETE CASCADE,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- Create charge_types table
CREATE TABLE charge_types (
  id VARCHAR(36) PRIMARY KEY DEFAULT (UUID()),
  name VARCHAR(100) UNIQUE NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_charge_type_name (name)
) ENGINE=InnoDB CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- Create weekly_sheets table
CREATE TABLE weekly_sheets (
  id VARCHAR(36) PRIMARY KEY DEFAULT (UUID()),
  controller_id VARCHAR(36) NOT NULL,
  user_id VARCHAR(36) NOT NULL,
  start_date DATE NOT NULL,
  status ENUM('active', 'closed') DEFAULT 'active',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_sheet_controller (controller_id),
  INDEX idx_sheet_user (user_id),
  INDEX idx_sheet_date (start_date),
  INDEX idx_sheet_status (status),
  UNIQUE KEY unique_sheet_per_week (controller_id, user_id, start_date),
  FOREIGN KEY (controller_id) REFERENCES controllers(id) ON DELETE CASCADE,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- Create daily_allowances table
CREATE TABLE daily_allowances (
  id VARCHAR(36) PRIMARY KEY DEFAULT (UUID()),
  sheet_id VARCHAR(36) NOT NULL,
  weekday TINYINT CHECK (weekday BETWEEN 1 AND 7),
  date DATE NOT NULL,
  allowance_amount DECIMAL(10,2) DEFAULT 0.00,
  INDEX idx_allowance_sheet (sheet_id),
  INDEX idx_allowance_date (date),
  INDEX idx_allowance_weekday (weekday),
  FOREIGN KEY (sheet_id) REFERENCES weekly_sheets(id) ON DELETE CASCADE
) ENGINE=InnoDB CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- Create daily_control table
CREATE TABLE daily_control (
  id VARCHAR(36) PRIMARY KEY DEFAULT (UUID()),
  sheet_id VARCHAR(36) NOT NULL,
  weekday TINYINT CHECK (weekday BETWEEN 1 AND 7),
  date DATE NOT NULL,
  signoff VARCHAR(20),
  INDEX idx_control_sheet (sheet_id),
  INDEX idx_control_date (date),
  UNIQUE KEY unique_daily_control (sheet_id, weekday),
  FOREIGN KEY (sheet_id) REFERENCES weekly_sheets(id) ON DELETE CASCADE
) ENGINE=InnoDB CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- Create charges table
CREATE TABLE charges (
  id VARCHAR(36) PRIMARY KEY DEFAULT (UUID()),
  user_id VARCHAR(36) NOT NULL,
  sheet_id VARCHAR(36) NOT NULL,
  timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  date DATE NOT NULL,
  amount DECIMAL(10,2) NOT NULL CHECK (amount >= 0),
  charge_type_id VARCHAR(36) NOT NULL,
  payment_type ENUM('cash', 'card') NOT NULL,
  comment TEXT,
  receipt_id VARCHAR(255),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_charges_user (user_id),
  INDEX idx_charges_sheet (sheet_id),
  INDEX idx_charges_date (date),
  INDEX idx_charges_type (charge_type_id),
  INDEX idx_charges_timestamp (timestamp),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (sheet_id) REFERENCES weekly_sheets(id) ON DELETE CASCADE,
  FOREIGN KEY (charge_type_id) REFERENCES charge_types(id)
) ENGINE=InnoDB CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- Create charge_logs table for audit trail
CREATE TABLE charge_logs (
  id VARCHAR(36) PRIMARY KEY DEFAULT (UUID()),
  charge_id VARCHAR(36),
  action ENUM('create', 'update', 'delete') NOT NULL,
  old_values JSON,
  new_values JSON NOT NULL,
  timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  user_id VARCHAR(36) NOT NULL,
  INDEX idx_log_charge (charge_id),
  INDEX idx_log_timestamp (timestamp),
  INDEX idx_log_user (user_id),
  INDEX idx_log_action (action),
  FOREIGN KEY (charge_id) REFERENCES charges(id) ON DELETE SET NULL,
  FOREIGN KEY (user_id) REFERENCES users(id)
) ENGINE=InnoDB CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- Insert default charge types
INSERT INTO charge_types (name) VALUES 
('Food'),
('Transport'),
('Entertainment'),
('Medical'),
('Gambling'),
('Others')
ON DUPLICATE KEY UPDATE name = VALUES(name);

-- Create views for easier data access

-- View for user details with controller info
CREATE OR REPLACE VIEW user_details AS
SELECT 
  u.id,
  u.name,
  u.surname,
  u.mobile,
  u.email,
  u.created_at,
  c.id as controller_id,
  CONCAT(c.name, ' ', c.surname) as controller_name,
  c.signoff_code
FROM users u
LEFT JOIN controllers c ON u.controller_id = c.id;

-- View for weekly sheet summary
CREATE OR REPLACE VIEW weekly_sheet_summary AS
SELECT 
  ws.id,
  ws.start_date,
  ws.status,
  CONCAT(u.name, ' ', u.surname) as user_name,
  CONCAT(c.name, ' ', c.surname) as controller_name,
  (SELECT SUM(allowance_amount) FROM daily_allowances da WHERE da.sheet_id = ws.id) as total_allowance,
  (SELECT COALESCE(SUM(amount), 0) FROM charges ch WHERE ch.sheet_id = ws.id) as total_charges,
  ((SELECT SUM(allowance_amount) FROM daily_allowances da WHERE da.sheet_id = ws.id) - 
   (SELECT COALESCE(SUM(amount), 0) FROM charges ch WHERE ch.sheet_id = ws.id)) as balance
FROM weekly_sheets ws
JOIN users u ON ws.user_id = u.id
JOIN controllers c ON ws.controller_id = c.id;

-- Create stored procedures for common operations

-- Procedure to create new weekly sheet with daily allowances
DELIMITER //
CREATE PROCEDURE CreateWeeklySheet(
  IN p_controller_id VARCHAR(36),
  IN p_user_id VARCHAR(36),
  IN p_start_date DATE,
  IN p_default_allowance DECIMAL(10,2)
)
BEGIN
  DECLARE v_sheet_id VARCHAR(36);
  DECLARE v_current_date DATE;
  DECLARE v_day_counter INT DEFAULT 0;
  
  -- Generate new sheet ID
  SET v_sheet_id = UUID();
  
  -- Insert weekly sheet
  INSERT INTO weekly_sheets (id, controller_id, user_id, start_date)
  VALUES (v_sheet_id, p_controller_id, p_user_id, p_start_date);
  
  -- Create daily allowances for the week (Monday to Sunday)
  SET v_current_date = p_start_date;
  WHILE v_day_counter < 7 DO
    INSERT INTO daily_allowances (sheet_id, weekday, date, allowance_amount)
    VALUES (v_sheet_id, v_day_counter + 1, v_current_date, p_default_allowance);
    
    INSERT INTO daily_control (sheet_id, weekday, date)
    VALUES (v_sheet_id, v_day_counter + 1, v_current_date);
    
    SET v_current_date = DATE_ADD(v_current_date, INTERVAL 1 DAY);
    SET v_day_counter = v_day_counter + 1;
  END WHILE;
  
  SELECT v_sheet_id as sheet_id;
END //
DELIMITER ;

-- Function to get Monday of current week
DELIMITER //
CREATE FUNCTION GetMondayOfWeek(input_date DATE)
RETURNS DATE
READS SQL DATA
DETERMINISTIC
BEGIN
  DECLARE monday_date DATE;
  SET monday_date = DATE_SUB(input_date, INTERVAL (WEEKDAY(input_date)) DAY);
  RETURN monday_date;
END //
DELIMITER ;