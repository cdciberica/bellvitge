-- Expense Control Application - Sample Data
-- This file contains sample data for testing and development
-- Database: bellvitge2025

USE bellvitge2025;

-- Insert sample admin (password: admin123)
INSERT INTO admins (id, username, email, password_hash) VALUES 
(UUID(), 'admin', 'admin@bellvitge.com', '$2a$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewGXr6wvzM6kR4vS');

-- Insert sample therapists (password: therapist123)
INSERT INTO therapists (id, name, surname, email, password_hash) VALUES 
(UUID(), 'Dr. Maria', 'Rodriguez', 'maria.rodriguez@bellvitge.com', '$2a$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewGXr6wvzM6kR4vS'),
(UUID(), 'Dr. Carlos', 'Martinez', 'carlos.martinez@bellvitge.com', '$2a$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewGXr6wvzM6kR4vS');

-- Insert sample controllers (password: controller123)
INSERT INTO controllers (id, name, surname, mobile, email, password_hash, signoff_code) VALUES 
(UUID(), 'Ana', 'Garcia', '+34600123456', 'ana.garcia@bellvitge.com', '$2a$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewGXr6wvzM6kR4vS', 'ANA2025'),
(UUID(), 'Pedro', 'Lopez', '+34600789012', 'pedro.lopez@bellvitge.com', '$2a$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewGXr6wvzM6kR4vS', 'PED2025');

-- Insert sample users (password: user123)
INSERT INTO users (id, name, surname, mobile, email, password_hash, controller_id) VALUES 
(UUID(), 'Juan', 'Perez', '+34600345678', 'juan.perez@bellvitge.com', '$2a$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewGXr6wvzM6kR4vS', 
 (SELECT id FROM controllers WHERE email = 'ana.garcia@bellvitge.com' LIMIT 1)),
(UUID(), 'Sofia', 'Fernandez', '+34600901234', 'sofia.fernandez@bellvitge.com', '$2a$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewGXr6wvzM6kR4vS',
 (SELECT id FROM controllers WHERE email = 'pedro.lopez@bellvitge.com' LIMIT 1));

-- Assign users to therapists
INSERT INTO therapist_users (therapist_id, user_id) VALUES
((SELECT id FROM therapists WHERE email = 'maria.rodriguez@bellvitge.com' LIMIT 1),
 (SELECT id FROM users WHERE email = 'juan.perez@bellvitge.com' LIMIT 1)),
((SELECT id FROM therapists WHERE email = 'carlos.martinez@bellvitge.com' LIMIT 1),
 (SELECT id FROM users WHERE email = 'sofia.fernandez@bellvitge.com' LIMIT 1));

-- Create sample weekly sheets for current week
SET @current_monday = (SELECT GetMondayOfWeek(CURDATE()));

-- Create weekly sheet for Juan Perez
CALL CreateWeeklySheet(
  (SELECT id FROM controllers WHERE email = 'ana.garcia@bellvitge.com' LIMIT 1),
  (SELECT id FROM users WHERE email = 'juan.perez@bellvitge.com' LIMIT 1),
  @current_monday,
  50.00
);

-- Create weekly sheet for Sofia Fernandez
CALL CreateWeeklySheet(
  (SELECT id FROM controllers WHERE email = 'pedro.lopez@bellvitge.com' LIMIT 1),
  (SELECT id FROM users WHERE email = 'sofia.fernandez@bellvitge.com' LIMIT 1),
  @current_monday,
  45.00
);

-- Add some sample charges
INSERT INTO charges (user_id, sheet_id, date, amount, charge_type_id, payment_type, comment) VALUES
((SELECT id FROM users WHERE email = 'juan.perez@bellvitge.com' LIMIT 1),
 (SELECT id FROM weekly_sheets WHERE user_id = (SELECT id FROM users WHERE email = 'juan.perez@bellvitge.com' LIMIT 1) AND status = 'active' LIMIT 1),
 @current_monday,
 15.50,
 (SELECT id FROM charge_types WHERE name = 'Food' LIMIT 1),
 'card',
 'Lunch at cafeteria'),

((SELECT id FROM users WHERE email = 'sofia.fernandez@bellvitge.com' LIMIT 1),
 (SELECT id FROM weekly_sheets WHERE user_id = (SELECT id FROM users WHERE email = 'sofia.fernandez@bellvitge.com' LIMIT 1) AND status = 'active' LIMIT 1),
 @current_monday,
 8.75,
 (SELECT id FROM charge_types WHERE name = 'Transport' LIMIT 1),
 'cash',
 'Bus ticket');

-- Sign off Monday for Juan
UPDATE daily_control 
SET signoff = 'ANA2025' 
WHERE sheet_id = (SELECT id FROM weekly_sheets WHERE user_id = (SELECT id FROM users WHERE email = 'juan.perez@bellvitge.com' LIMIT 1) AND status = 'active' LIMIT 1)
AND weekday = 1;

-- Display success message
SELECT 'Sample data inserted successfully!' as message;

-- Show created accounts for reference
SELECT 'ADMIN ACCOUNTS' as account_type, username, email, 'admin123' as password FROM admins
UNION ALL
SELECT 'THERAPIST ACCOUNTS', CONCAT(name, ' ', surname), email, 'therapist123' FROM therapists
UNION ALL
SELECT 'CONTROLLER ACCOUNTS', CONCAT(name, ' ', surname, ' (', signoff_code, ')'), email, 'controller123' FROM controllers
UNION ALL
SELECT 'USER ACCOUNTS', CONCAT(name, ' ', surname), email, 'user123' FROM users;