-- ============================================
-- GearGuard Database Schema
-- MySQL Database Setup
-- ============================================

-- Drop existing tables if they exist (for fresh setup)
DROP TABLE IF EXISTS maintenance_request_logs;
DROP TABLE IF EXISTS maintenance_requests;
DROP TABLE IF EXISTS equipment;
DROP TABLE IF EXISTS team_members;
DROP TABLE IF EXISTS maintenance_teams;
DROP TABLE IF EXISTS employees;
DROP TABLE IF EXISTS departments;

-- ============================================
-- 1. DEPARTMENTS TABLE
-- ============================================
CREATE TABLE departments (
    id INT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(100) NOT NULL UNIQUE,
    description TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================
-- 2. EMPLOYEES TABLE
-- ============================================
CREATE TABLE employees (
    id INT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(150) NOT NULL,
    email VARCHAR(255) NOT NULL UNIQUE,
    phone VARCHAR(20),
    avatar_url VARCHAR(500),
    department_id INT,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (department_id) REFERENCES departments(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================
-- 3. MAINTENANCE TEAMS TABLE
-- ============================================
CREATE TABLE maintenance_teams (
    id INT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(100) NOT NULL UNIQUE,
    specialization VARCHAR(255),
    description TEXT,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================
-- 4. TEAM MEMBERS TABLE (Many-to-Many: Teams <-> Employees)
-- ============================================
CREATE TABLE team_members (
    id INT PRIMARY KEY AUTO_INCREMENT,
    team_id INT NOT NULL,
    employee_id INT NOT NULL,
    is_default_technician BOOLEAN DEFAULT FALSE,
    joined_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (team_id) REFERENCES maintenance_teams(id) ON DELETE CASCADE,
    FOREIGN KEY (employee_id) REFERENCES employees(id) ON DELETE CASCADE,
    UNIQUE KEY unique_team_member (team_id, employee_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================
-- 5. EQUIPMENT TABLE
-- ============================================
CREATE TABLE equipment (
    id INT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(200) NOT NULL,
    serial_number VARCHAR(100) UNIQUE,
    category ENUM('Machine', 'Vehicle', 'Computer', 'Tool', 'Other') DEFAULT 'Other',
    purchase_date DATE,
    warranty_expiry DATE,
    location VARCHAR(255),
    department_id INT,
    owner_id INT,
    maintenance_team_id INT,
    default_technician_id INT,
    is_scrapped BOOLEAN DEFAULT FALSE,
    scrap_date DATE,
    scrap_notes TEXT,
    notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (department_id) REFERENCES departments(id) ON DELETE SET NULL,
    FOREIGN KEY (owner_id) REFERENCES employees(id) ON DELETE SET NULL,
    FOREIGN KEY (maintenance_team_id) REFERENCES maintenance_teams(id) ON DELETE SET NULL,
    FOREIGN KEY (default_technician_id) REFERENCES employees(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Create indexes for common queries
CREATE INDEX idx_equipment_department ON equipment(department_id);
CREATE INDEX idx_equipment_owner ON equipment(owner_id);
CREATE INDEX idx_equipment_team ON equipment(maintenance_team_id);
CREATE INDEX idx_equipment_category ON equipment(category);
CREATE INDEX idx_equipment_scrapped ON equipment(is_scrapped);

-- ============================================
-- 6. MAINTENANCE REQUESTS TABLE
-- ============================================
CREATE TABLE maintenance_requests (
    id INT PRIMARY KEY AUTO_INCREMENT,
    subject VARCHAR(255) NOT NULL,
    description TEXT,
    request_type ENUM('Corrective', 'Preventive') NOT NULL DEFAULT 'Corrective',
    stage ENUM('New', 'In Progress', 'Repaired', 'Scrap') NOT NULL DEFAULT 'New',
    priority ENUM('Low', 'Medium', 'High', 'Critical') DEFAULT 'Medium',
    equipment_id INT NOT NULL,
    team_id INT,
    assigned_to INT,
    scheduled_date DATE,
    due_date DATE,
    completion_date DATETIME,
    duration_hours DECIMAL(10, 2),
    is_overdue BOOLEAN DEFAULT FALSE,
    created_by INT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (equipment_id) REFERENCES equipment(id) ON DELETE CASCADE,
    FOREIGN KEY (team_id) REFERENCES maintenance_teams(id) ON DELETE SET NULL,
    FOREIGN KEY (assigned_to) REFERENCES employees(id) ON DELETE SET NULL,
    FOREIGN KEY (created_by) REFERENCES employees(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Create indexes for common queries
CREATE INDEX idx_request_stage ON maintenance_requests(stage);
CREATE INDEX idx_request_type ON maintenance_requests(request_type);
CREATE INDEX idx_request_equipment ON maintenance_requests(equipment_id);
CREATE INDEX idx_request_team ON maintenance_requests(team_id);
CREATE INDEX idx_request_assigned ON maintenance_requests(assigned_to);
CREATE INDEX idx_request_scheduled ON maintenance_requests(scheduled_date);
CREATE INDEX idx_request_overdue ON maintenance_requests(is_overdue);

-- ============================================
-- 7. MAINTENANCE REQUEST LOGS TABLE (Activity History)
-- ============================================
CREATE TABLE maintenance_request_logs (
    id INT PRIMARY KEY AUTO_INCREMENT,
    request_id INT NOT NULL,
    action VARCHAR(100) NOT NULL,
    old_value TEXT,
    new_value TEXT,
    notes TEXT,
    performed_by INT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (request_id) REFERENCES maintenance_requests(id) ON DELETE CASCADE,
    FOREIGN KEY (performed_by) REFERENCES employees(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE INDEX idx_log_request ON maintenance_request_logs(request_id);

-- ============================================
-- TRIGGERS FOR AUTOMATION
-- ============================================

-- Trigger: Update is_overdue flag
DELIMITER //
CREATE TRIGGER update_overdue_status
BEFORE UPDATE ON maintenance_requests
FOR EACH ROW
BEGIN
    IF NEW.due_date IS NOT NULL AND NEW.due_date < CURDATE() AND NEW.stage NOT IN ('Repaired', 'Scrap') THEN
        SET NEW.is_overdue = TRUE;
    ELSE
        SET NEW.is_overdue = FALSE;
    END IF;
END//
DELIMITER ;

-- Trigger: Mark equipment as scrapped when request moves to Scrap stage
DELIMITER //
CREATE TRIGGER mark_equipment_scrapped
AFTER UPDATE ON maintenance_requests
FOR EACH ROW
BEGIN
    IF NEW.stage = 'Scrap' AND OLD.stage != 'Scrap' THEN
        UPDATE equipment 
        SET is_scrapped = TRUE, 
            scrap_date = CURDATE(),
            scrap_notes = CONCAT('Scrapped via maintenance request #', NEW.id)
        WHERE id = NEW.equipment_id;
    END IF;
END//
DELIMITER ;

-- ============================================
-- VIEW: Open Requests Count per Equipment
-- ============================================
CREATE VIEW equipment_open_requests AS
SELECT 
    e.id AS equipment_id,
    e.name AS equipment_name,
    COUNT(mr.id) AS open_request_count
FROM equipment e
LEFT JOIN maintenance_requests mr ON e.id = mr.equipment_id 
    AND mr.stage IN ('New', 'In Progress')
GROUP BY e.id, e.name;

-- ============================================
-- VIEW: Team Workload
-- ============================================
CREATE VIEW team_workload AS
SELECT 
    mt.id AS team_id,
    mt.name AS team_name,
    COUNT(mr.id) AS total_requests,
    SUM(CASE WHEN mr.stage = 'New' THEN 1 ELSE 0 END) AS new_count,
    SUM(CASE WHEN mr.stage = 'In Progress' THEN 1 ELSE 0 END) AS in_progress_count,
    SUM(CASE WHEN mr.stage = 'Repaired' THEN 1 ELSE 0 END) AS repaired_count
FROM maintenance_teams mt
LEFT JOIN maintenance_requests mr ON mt.id = mr.team_id
GROUP BY mt.id, mt.name;

SELECT 'GearGuard Database Schema Created Successfully!' AS Status;
