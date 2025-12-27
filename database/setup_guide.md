# MySQL Database Setup Guide for GearGuard

## Prerequisites
- MySQL Server 8.0+ installed
- MySQL command-line client or MySQL Workbench

---

## Step-by-Step Setup

### Step 1: Open MySQL Command Line
```bash
mysql -u root -p
```
Enter your root password when prompted.

---

### Step 2: Create Database and User
Run these commands in MySQL:

```sql
-- Create the database
CREATE DATABASE gearguard CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- Create dedicated user
CREATE USER 'gearguard_user'@'localhost' IDENTIFIED BY 'GearGuard@2024';

-- Grant all permissions
GRANT ALL PRIVILEGES ON gearguard.* TO 'gearguard_user'@'localhost';
FLUSH PRIVILEGES;

-- Verify database created
SHOW DATABASES LIKE 'gearguard';
```

---

### Step 3: Run Schema Script
Exit MySQL and run from command line:

```bash
cd "c:\Users\Asus\OneDrive\Desktop\gear guard"
mysql -u gearguard_user -p gearguard < database/schema.sql
```

Or in MySQL Workbench:
1. Connect as `gearguard_user`
2. Open `database/schema.sql`
3. Execute the script

---

### Step 4: Load Sample Data (Optional)
```bash
mysql -u gearguard_user -p gearguard < database/seed_data.sql
```

---

### Step 5: Verify Installation
Connect and verify tables:

```sql
USE gearguard;
SHOW TABLES;
```

Expected output:
```
+----------------------+
| Tables_in_gearguard  |
+----------------------+
| departments          |
| employees            |
| equipment            |
| maintenance_requests |
| maintenance_request_logs |
| maintenance_teams    |
| team_members         |
+----------------------+
```

---

## Connection Details for Application

| Setting | Value |
|---------|-------|
| Host | `localhost` |
| Port | `3306` |
| Database | `gearguard` |
| Username | `gearguard_user` |
| Password | `GearGuard@2024` |

---

## Troubleshooting

### Error: Access denied
```sql
-- Reset user password
ALTER USER 'gearguard_user'@'localhost' IDENTIFIED BY 'NewPassword123';
FLUSH PRIVILEGES;
```

### Error: Database doesn't exist
```sql
CREATE DATABASE IF NOT EXISTS gearguard;
```

### View existing data
```sql
SELECT * FROM equipment LIMIT 5;
SELECT * FROM maintenance_requests ORDER BY created_at DESC LIMIT 10;
```
