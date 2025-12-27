# GearGuard - Maintenance Management System

A comprehensive maintenance tracking system for managing equipment, maintenance teams, and service requests.

## 🏗️ Project Structure

```
gear guard/
├── backend/                    # Flask API Server
│   ├── app/
│   │   ├── models/            # SQLAlchemy models
│   │   ├── routes/            # API endpoints
│   │   └── services/          # Business logic
│   ├── requirements.txt
│   └── run.py
├── frontend/                   # React Application
│   └── src/
│       ├── components/        # Reusable UI components
│       ├── pages/             # Page components
│       └── services/          # API service layer
└── database/                   # SQL Scripts
    ├── schema.sql             # Database schema
    ├── seed_data.sql          # Sample data
    └── setup_guide.md         # Setup instructions
```

## 🚀 Quick Start

### Prerequisites
- Python 3.8+
- Node.js 18+
- MySQL 8.0+

### Step 1: Setup MySQL Database

```sql
-- Connect to MySQL
mysql -u root -p

-- Create database and user
CREATE DATABASE gearguard CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE USER 'gearguard_user'@'localhost' IDENTIFIED BY 'GearGuard@2024';
GRANT ALL PRIVILEGES ON gearguard.* TO 'gearguard_user'@'localhost';
FLUSH PRIVILEGES;
```

Run the schema:
```bash
mysql -u gearguard_user -p gearguard < database/schema.sql
mysql -u gearguard_user -p gearguard < database/seed_data.sql
```

### Step 2: Start Backend (Flask)

```bash
cd backend

# Create virtual environment
python -m venv venv
venv\Scripts\activate    # Windows
# source venv/bin/activate  # Linux/Mac

# Install dependencies
pip install -r requirements.txt

# Copy and configure environment
copy .env.example .env

# Run server
python run.py
```

Backend runs at: `http://localhost:5000`

### Step 3: Start Frontend (React)

```bash
cd frontend

# Install dependencies
npm install

# Start development server
npm run dev
```

Frontend runs at: `http://localhost:5173`

## ✨ Features

### Equipment Management
- Track machines, vehicles, computers, tools
- Ownership by department or employee
- Warranty tracking
- Smart Button showing open maintenance requests

### Maintenance Teams
- Create specialized teams (Mechanics, Electricians, IT Support)
- Assign team members with default technician
- Workflow logic ensures only team members handle requests

### Maintenance Requests
- **Corrective**: Unplanned breakdown repairs
- **Preventive**: Scheduled routine maintenance
- Auto-fill team and technician from equipment
- Stage tracking: New → In Progress → Repaired → Scrap

### Views
- **Kanban Board**: Drag & drop cards between stages
- **Calendar**: Schedule preventive maintenance
- **Dashboard**: Stats and quick access

### Automation
- Overdue detection with visual indicators
- Scrap logic marks equipment as unusable
- Activity logging for audit trail

## 🔌 API Endpoints

| Endpoint | Methods | Description |
|----------|---------|-------------|
| `/api/departments` | GET, POST | Manage departments |
| `/api/employees` | GET, POST | Manage employees |
| `/api/teams` | GET, POST | Manage maintenance teams |
| `/api/equipment` | GET, POST | Manage equipment |
| `/api/requests` | GET, POST | Manage maintenance requests |
| `/api/requests/kanban` | GET | Get Kanban board data |
| `/api/requests/calendar` | GET | Get calendar events |

## 🔧 Configuration

### Backend (.env)
```
MYSQL_HOST=localhost
MYSQL_PORT=3306
MYSQL_USER=gearguard_user
MYSQL_PASSWORD=GearGuard@2024
MYSQL_DATABASE=gearguard
```

### Frontend (.env)
```
VITE_API_URL=http://localhost:5000/api
```

## 📱 Screenshots

- Dashboard with stats and quick links
- Kanban board with drag & drop
- Calendar for preventive maintenance
- Equipment cards with Smart Button

---

Built with ❤️ using Flask + React + MySQL
