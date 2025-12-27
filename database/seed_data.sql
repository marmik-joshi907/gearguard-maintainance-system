-- ============================================
-- GearGuard Sample Data
-- Run after schema.sql
-- ============================================

USE gearguard;

-- ============================================
-- 1. Insert Departments
-- ============================================
INSERT INTO departments (name, description) VALUES
('Production', 'Manufacturing and production floor operations'),
('IT', 'Information Technology and computer systems'),
('Logistics', 'Warehouse and transportation management'),
('Administration', 'Office and administrative operations'),
('Quality Control', 'Quality assurance and testing');

-- ============================================
-- 2. Insert Employees
-- ============================================
INSERT INTO employees (name, email, phone, department_id) VALUES
('John Smith', 'john.smith@company.com', '+1-555-0101', 1),
('Sarah Johnson', 'sarah.johnson@company.com', '+1-555-0102', 1),
('Mike Wilson', 'mike.wilson@company.com', '+1-555-0103', 2),
('Emily Brown', 'emily.brown@company.com', '+1-555-0104', 2),
('David Lee', 'david.lee@company.com', '+1-555-0105', 3),
('Lisa Anderson', 'lisa.anderson@company.com', '+1-555-0106', 3),
('Robert Taylor', 'robert.taylor@company.com', '+1-555-0107', 4),
('Jennifer Martinez', 'jennifer.martinez@company.com', '+1-555-0108', 5),
('Carlos Rodriguez', 'carlos.rodriguez@company.com', '+1-555-0109', 1),
('Amanda White', 'amanda.white@company.com', '+1-555-0110', 2);

-- ============================================
-- 3. Insert Maintenance Teams
-- ============================================
INSERT INTO maintenance_teams (name, specialization, description) VALUES
('Mechanics', 'Mechanical Systems', 'Handles all mechanical equipment repairs and maintenance'),
('Electricians', 'Electrical Systems', 'Manages electrical systems and power equipment'),
('IT Support', 'Computer & Network', 'Computer hardware, software, and network maintenance'),
('HVAC Team', 'Climate Control', 'Heating, ventilation, and air conditioning systems'),
('General Maintenance', 'Facility Management', 'General facility upkeep and minor repairs');

-- ============================================
-- 4. Assign Team Members
-- ============================================
INSERT INTO team_members (team_id, employee_id, is_default_technician) VALUES
(1, 1, TRUE),   -- John Smith -> Mechanics (default)
(1, 2, FALSE),  -- Sarah Johnson -> Mechanics
(2, 9, TRUE),   -- Carlos Rodriguez -> Electricians (default)
(3, 3, TRUE),   -- Mike Wilson -> IT Support (default)
(3, 4, FALSE),  -- Emily Brown -> IT Support
(3, 10, FALSE), -- Amanda White -> IT Support
(4, 5, TRUE),   -- David Lee -> HVAC Team (default)
(5, 6, TRUE);   -- Lisa Anderson -> General Maintenance (default)

-- ============================================
-- 5. Insert Equipment
-- ============================================
INSERT INTO equipment (name, serial_number, category, purchase_date, warranty_expiry, location, department_id, owner_id, maintenance_team_id, default_technician_id) VALUES
('CNC Machine 01', 'CNC-2023-001', 'Machine', '2023-01-15', '2026-01-15', 'Production Floor - Bay A', 1, NULL, 1, 1),
('CNC Machine 02', 'CNC-2023-002', 'Machine', '2023-03-20', '2026-03-20', 'Production Floor - Bay B', 1, NULL, 1, 1),
('Forklift FL-01', 'FL-2022-001', 'Vehicle', '2022-06-10', '2025-06-10', 'Warehouse Section 1', 3, 5, 1, 1),
('Forklift FL-02', 'FL-2022-002', 'Vehicle', '2022-06-10', '2025-06-10', 'Warehouse Section 2', 3, 6, 1, 1),
('Dell Laptop - Sarah', 'DELL-2024-001', 'Computer', '2024-02-01', '2027-02-01', 'Production Office', 1, 2, 3, 3),
('HP Workstation - IT Lab', 'HP-2023-015', 'Computer', '2023-08-15', '2026-08-15', 'IT Lab', 2, 3, 3, 3),
('Printer 01', 'PRN-2023-001', 'Other', '2023-04-10', '2025-04-10', 'Admin Office', 4, NULL, 3, 3),
('HVAC Unit - Main', 'HVAC-2021-001', 'Machine', '2021-11-20', '2024-11-20', 'Main Building Roof', 4, NULL, 4, 5),
('Conveyor Belt System', 'CONV-2022-001', 'Machine', '2022-09-01', '2025-09-01', 'Production Floor - Assembly Line', 1, NULL, 2, 9),
('Testing Equipment TE-01', 'TEST-2023-001', 'Tool', '2023-05-15', '2026-05-15', 'QC Lab', 5, 8, 2, 9);

-- ============================================
-- 6. Insert Sample Maintenance Requests
-- ============================================
INSERT INTO maintenance_requests (subject, description, request_type, stage, priority, equipment_id, team_id, assigned_to, scheduled_date, due_date, created_by) VALUES
-- Corrective (Breakdown) requests
('Leaking Oil', 'CNC Machine 01 is leaking hydraulic oil from the main cylinder. Immediate attention required.', 'Corrective', 'New', 'High', 1, 1, NULL, NULL, DATE_ADD(CURDATE(), INTERVAL 1 DAY), 2),
('Screen Flickering', 'Laptop screen has been flickering intermittently. May need display replacement.', 'Corrective', 'In Progress', 'Medium', 5, 3, 3, NULL, DATE_ADD(CURDATE(), INTERVAL 3 DAY), 2),
('Forklift Not Starting', 'Forklift FL-01 fails to start. Battery or starter motor issue suspected.', 'Corrective', 'Repaired', 'Critical', 3, 1, 1, NULL, DATE_SUB(CURDATE(), INTERVAL 2 DAY), 5),
('Printer Paper Jam', 'Printer constantly jamming. Internal rollers may need cleaning or replacement.', 'Corrective', 'New', 'Low', 7, 3, NULL, NULL, DATE_ADD(CURDATE(), INTERVAL 5 DAY), 7),

-- Preventive (Routine) requests
('Monthly CNC Checkup', 'Routine monthly maintenance for CNC Machine 02. Check all moving parts and lubrication.', 'Preventive', 'New', 'Medium', 2, 1, 1, DATE_ADD(CURDATE(), INTERVAL 7 DAY), DATE_ADD(CURDATE(), INTERVAL 7 DAY), 1),
('Quarterly HVAC Service', 'Scheduled quarterly service for main HVAC unit. Filter replacement and system check.', 'Preventive', 'New', 'Medium', 8, 4, 5, DATE_ADD(CURDATE(), INTERVAL 14 DAY), DATE_ADD(CURDATE(), INTERVAL 14 DAY), 7),
('Annual Conveyor Inspection', 'Comprehensive annual inspection of conveyor belt system. Check belts, motors, and sensors.', 'Preventive', 'In Progress', 'High', 9, 2, 9, CURDATE(), DATE_ADD(CURDATE(), INTERVAL 2 DAY), 1),

-- Overdue request for testing
('Testing Equipment Calibration', 'Annual calibration required for testing equipment TE-01.', 'Preventive', 'New', 'High', 10, 2, NULL, DATE_SUB(CURDATE(), INTERVAL 5 DAY), DATE_SUB(CURDATE(), INTERVAL 3 DAY), 8);

-- Update the overdue flag for the overdue request
UPDATE maintenance_requests 
SET is_overdue = TRUE 
WHERE due_date < CURDATE() AND stage NOT IN ('Repaired', 'Scrap');

-- ============================================
-- 7. Insert Sample Request Logs
-- ============================================
INSERT INTO maintenance_request_logs (request_id, action, old_value, new_value, notes, performed_by) VALUES
(2, 'Stage Change', 'New', 'In Progress', 'Started working on the laptop screen issue.', 3),
(3, 'Stage Change', 'New', 'In Progress', 'Diagnosed as battery issue.', 1),
(3, 'Stage Change', 'In Progress', 'Repaired', 'Replaced battery. Forklift now operational.', 1),
(3, 'Duration Recorded', NULL, '2.5', 'Total repair time: 2.5 hours', 1),
(7, 'Stage Change', 'New', 'In Progress', 'Beginning annual inspection.', 9);

SELECT 'Sample Data Inserted Successfully!' AS Status;
SELECT COUNT(*) AS 'Total Equipment' FROM equipment;
SELECT COUNT(*) AS 'Total Requests' FROM maintenance_requests;
SELECT COUNT(*) AS 'Total Employees' FROM employees;
