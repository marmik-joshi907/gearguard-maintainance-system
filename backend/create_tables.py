"""Script to create database tables directly"""
import pymysql

# Connect to MySQL
conn = pymysql.connect(
    host='127.0.0.1',
    port=3306,
    user='root',
    password='marmik1409',
    database='gearguard'
)
cursor = conn.cursor()

# Check existing tables
cursor.execute("SHOW TABLES")
tables = cursor.fetchall()
print(f"Existing tables: {tables}")

# If no tables, create them manually
if not tables:
    print("\nNo tables found. Creating tables...")
    
    # Create tables
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS departments (
        id INT AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(100) NOT NULL UNIQUE,
        description TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
    """)
    
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS employees (
        id INT AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(100) NOT NULL,
        email VARCHAR(120) UNIQUE,
        phone VARCHAR(20),
        job_title VARCHAR(100),
        department_id INT,
        is_active BOOLEAN DEFAULT TRUE,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (department_id) REFERENCES departments(id)
    )
    """)
    
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS maintenance_teams (
        id INT AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(100) NOT NULL,
        specialization VARCHAR(100),
        description TEXT,
        is_active BOOLEAN DEFAULT TRUE,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
    """)
    
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS team_members (
        id INT AUTO_INCREMENT PRIMARY KEY,
        team_id INT NOT NULL,
        employee_id INT NOT NULL,
        is_default_technician BOOLEAN DEFAULT FALSE,
        joined_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (team_id) REFERENCES maintenance_teams(id),
        FOREIGN KEY (employee_id) REFERENCES employees(id),
        UNIQUE KEY (team_id, employee_id)
    )
    """)
    
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS equipment (
        id INT AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(100) NOT NULL,
        serial_number VARCHAR(100) UNIQUE,
        category ENUM('Machine', 'Vehicle', 'Computer', 'Tool', 'Other'),
        purchase_date DATE,
        warranty_expiry DATE,
        location VARCHAR(200),
        notes TEXT,
        is_scrapped BOOLEAN DEFAULT FALSE,
        scrap_date DATE,
        scrap_notes TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        department_id INT,
        owner_id INT,
        maintenance_team_id INT,
        default_technician_id INT,
        FOREIGN KEY (department_id) REFERENCES departments(id),
        FOREIGN KEY (owner_id) REFERENCES employees(id),
        FOREIGN KEY (maintenance_team_id) REFERENCES maintenance_teams(id),
        FOREIGN KEY (default_technician_id) REFERENCES employees(id)
    )
    """)
    
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS maintenance_requests (
        id INT AUTO_INCREMENT PRIMARY KEY,
        subject VARCHAR(200) NOT NULL,
        description TEXT,
        request_type ENUM('Corrective', 'Preventive') DEFAULT 'Corrective',
        stage ENUM('New', 'In Progress', 'Repaired', 'Scrap') DEFAULT 'New',
        priority ENUM('Low', 'Medium', 'High', 'Critical') DEFAULT 'Medium',
        scheduled_date DATE,
        due_date DATE,
        completed_date DATETIME,
        duration_hours FLOAT,
        is_overdue BOOLEAN DEFAULT FALSE,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        equipment_id INT NOT NULL,
        team_id INT,
        assigned_to INT,
        created_by INT,
        FOREIGN KEY (equipment_id) REFERENCES equipment(id),
        FOREIGN KEY (team_id) REFERENCES maintenance_teams(id),
        FOREIGN KEY (assigned_to) REFERENCES employees(id),
        FOREIGN KEY (created_by) REFERENCES employees(id)
    )
    """)
    
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS maintenance_request_logs (
        id INT AUTO_INCREMENT PRIMARY KEY,
        request_id INT NOT NULL,
        action VARCHAR(100) NOT NULL,
        old_value VARCHAR(200),
        new_value VARCHAR(200),
        notes TEXT,
        performed_by INT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (request_id) REFERENCES maintenance_requests(id) ON DELETE CASCADE,
        FOREIGN KEY (performed_by) REFERENCES employees(id)
    )
    """)
    
    conn.commit()
    print("✓ Tables created successfully!")

# Verify tables again
cursor.execute("SHOW TABLES")
tables = cursor.fetchall()
print(f"\nTables now: {[t[0] for t in tables]}")

cursor.close()
conn.close()
