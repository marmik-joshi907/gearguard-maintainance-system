"""
GearGuard - Database Models
"""
from enum import Enum
from datetime import datetime, date
from app import db


# Enums for controlled fields
class EquipmentCategory(Enum):
    MACHINE = 'Machine'
    VEHICLE = 'Vehicle'
    COMPUTER = 'Computer'
    TOOL = 'Tool'
    OTHER = 'Other'


class RequestType(Enum):
    CORRECTIVE = 'Corrective'
    PREVENTIVE = 'Preventive'


class RequestStage(Enum):
    NEW = 'New'
    IN_PROGRESS = 'In Progress'
    REPAIRED = 'Repaired'
    SCRAP = 'Scrap'


class RequestPriority(Enum):
    LOW = 'Low'
    MEDIUM = 'Medium'
    HIGH = 'High'
    CRITICAL = 'Critical'


# Department Model
class Department(db.Model):
    __tablename__ = 'departments'
    
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(100), nullable=False, unique=True)
    description = db.Column(db.Text)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    
    # Relationships
    employees = db.relationship('Employee', backref='department', lazy='dynamic')
    equipment = db.relationship('Equipment', backref='department', lazy='dynamic')
    
    def to_dict(self):
        return {
            'id': self.id,
            'name': self.name,
            'description': self.description,
            'employee_count': self.employees.count(),
            'equipment_count': self.equipment.count()
        }


# Employee Model
class Employee(db.Model):
    __tablename__ = 'employees'
    
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(100), nullable=False)
    email = db.Column(db.String(120), unique=True)
    phone = db.Column(db.String(20))
    job_title = db.Column(db.String(100))
    department_id = db.Column(db.Integer, db.ForeignKey('departments.id'))
    is_active = db.Column(db.Boolean, default=True)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    
    # Relationships
    team_memberships = db.relationship('TeamMember', backref='employee', lazy='dynamic')
    owned_equipment = db.relationship('Equipment', backref='owner', lazy='dynamic',
                                       foreign_keys='Equipment.owner_id')
    assigned_requests = db.relationship('MaintenanceRequest', backref='assignee', lazy='dynamic',
                                         foreign_keys='MaintenanceRequest.assigned_to')
    
    def to_dict(self):
        return {
            'id': self.id,
            'name': self.name,
            'email': self.email,
            'phone': self.phone,
            'job_title': self.job_title,
            'department_id': self.department_id,
            'department_name': self.department.name if self.department else None,
            'is_active': self.is_active
        }


# Maintenance Team Model
class MaintenanceTeam(db.Model):
    __tablename__ = 'maintenance_teams'
    
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(100), nullable=False)
    specialization = db.Column(db.String(100))
    description = db.Column(db.Text)
    is_active = db.Column(db.Boolean, default=True)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    
    # Relationships
    members = db.relationship('TeamMember', backref='team', lazy='dynamic')
    equipment = db.relationship('Equipment', backref='maintenance_team', lazy='dynamic')
    requests = db.relationship('MaintenanceRequest', backref='team', lazy='dynamic')
    
    def to_dict(self, include_members=False):
        data = {
            'id': self.id,
            'name': self.name,
            'specialization': self.specialization,
            'description': self.description,
            'is_active': self.is_active,
            'member_count': self.members.count()
        }
        if include_members:
            data['members'] = [m.to_dict() for m in self.members.all()]
        return data


# Team Member (junction table with extra fields)
class TeamMember(db.Model):
    __tablename__ = 'team_members'
    
    id = db.Column(db.Integer, primary_key=True)
    team_id = db.Column(db.Integer, db.ForeignKey('maintenance_teams.id'), nullable=False)
    employee_id = db.Column(db.Integer, db.ForeignKey('employees.id'), nullable=False)
    is_default_technician = db.Column(db.Boolean, default=False)
    joined_at = db.Column(db.DateTime, default=datetime.utcnow)
    
    __table_args__ = (db.UniqueConstraint('team_id', 'employee_id'),)
    
    def to_dict(self):
        return {
            'id': self.id,
            'team_id': self.team_id,
            'employee_id': self.employee_id,
            'employee_name': self.employee.name if self.employee else None,
            'is_default_technician': self.is_default_technician,
            'joined_at': self.joined_at.isoformat() if self.joined_at else None
        }


# Equipment Model
class Equipment(db.Model):
    __tablename__ = 'equipment'
    
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(100), nullable=False)
    serial_number = db.Column(db.String(100), unique=True)
    category = db.Column(db.String(50))  # Using String instead of Enum for flexibility
    purchase_date = db.Column(db.Date)
    warranty_expiry = db.Column(db.Date)
    location = db.Column(db.String(200))
    notes = db.Column(db.Text)
    is_scrapped = db.Column(db.Boolean, default=False)
    scrap_date = db.Column(db.Date)
    scrap_notes = db.Column(db.Text)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    
    # Foreign Keys
    department_id = db.Column(db.Integer, db.ForeignKey('departments.id'))
    owner_id = db.Column(db.Integer, db.ForeignKey('employees.id'))
    maintenance_team_id = db.Column(db.Integer, db.ForeignKey('maintenance_teams.id'))
    default_technician_id = db.Column(db.Integer, db.ForeignKey('employees.id'))
    
    # Relationships
    maintenance_requests = db.relationship('MaintenanceRequest', backref='equipment', lazy='dynamic')
    default_technician = db.relationship('Employee', foreign_keys=[default_technician_id])
    
    def to_dict(self, include_requests=False):
        data = {
            'id': self.id,
            'name': self.name,
            'serial_number': self.serial_number,
            'category': self.category,
            'purchase_date': self.purchase_date.isoformat() if self.purchase_date else None,
            'warranty_expiry': self.warranty_expiry.isoformat() if self.warranty_expiry else None,
            'location': self.location,
            'notes': self.notes,
            'is_scrapped': self.is_scrapped,
            'department_id': self.department_id,
            'department_name': self.department.name if self.department else None,
            'owner_id': self.owner_id,
            'owner_name': self.owner.name if self.owner else None,
            'maintenance_team_id': self.maintenance_team_id,
            'maintenance_team_name': self.maintenance_team.name if self.maintenance_team else None,
            'default_technician_id': self.default_technician_id,
            'default_technician_name': self.default_technician.name if self.default_technician else None,
            'open_request_count': self.get_open_request_count()
        }
        if include_requests:
            data['requests'] = [r.to_dict() for r in self.maintenance_requests.limit(10).all()]
        return data
    
    def get_open_request_count(self):
        return self.maintenance_requests.filter(
            MaintenanceRequest.stage.in_(['New', 'In Progress'])
        ).count()


# Maintenance Request Model
class MaintenanceRequest(db.Model):
    __tablename__ = 'maintenance_requests'
    
    id = db.Column(db.Integer, primary_key=True)
    subject = db.Column(db.String(200), nullable=False)
    description = db.Column(db.Text)
    request_type = db.Column(db.String(50), default='Corrective')  # Corrective, Preventive
    stage = db.Column(db.String(50), default='New')  # New, In Progress, Repaired, Scrap
    priority = db.Column(db.String(50), default='Medium')  # Low, Medium, High, Critical
    
    scheduled_date = db.Column(db.Date)
    due_date = db.Column(db.Date)
    completed_date = db.Column(db.DateTime)
    duration_hours = db.Column(db.Float)
    is_overdue = db.Column(db.Boolean, default=False)
    
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    # Foreign Keys
    equipment_id = db.Column(db.Integer, db.ForeignKey('equipment.id'), nullable=False)
    team_id = db.Column(db.Integer, db.ForeignKey('maintenance_teams.id'))
    assigned_to = db.Column(db.Integer, db.ForeignKey('employees.id'))
    created_by = db.Column(db.Integer, db.ForeignKey('employees.id'))
    
    # Relationships
    logs = db.relationship('MaintenanceRequestLog', backref='request', lazy='dynamic',
                           cascade='all, delete-orphan')
    creator = db.relationship('Employee', foreign_keys=[created_by])
    
    def to_dict(self, include_logs=False):
        data = {
            'id': self.id,
            'subject': self.subject,
            'description': self.description,
            'request_type': self.request_type,
            'stage': self.stage,
            'priority': self.priority,
            'scheduled_date': self.scheduled_date.isoformat() if self.scheduled_date else None,
            'due_date': self.due_date.isoformat() if self.due_date else None,
            'completed_date': self.completed_date.isoformat() if self.completed_date else None,
            'duration_hours': self.duration_hours,
            'is_overdue': self.check_overdue(),
            'equipment_id': self.equipment_id,
            'equipment_name': self.equipment.name if self.equipment else None,
            'team_id': self.team_id,
            'team_name': self.team.name if self.team else None,
            'assigned_to': self.assigned_to,
            'assignee_name': self.assignee.name if self.assignee else None,
            'created_at': self.created_at.isoformat() if self.created_at else None,
            'updated_at': self.updated_at.isoformat() if self.updated_at else None
        }
        if include_logs:
            data['logs'] = [log.to_dict() for log in self.logs.order_by(MaintenanceRequestLog.created_at.desc()).all()]
        return data
    
    def check_overdue(self):
        if self.stage in ['Repaired', 'Scrap']:
            return False
        if self.due_date and self.due_date < date.today():
            self.is_overdue = True
            return True
        return False


# Maintenance Request Log Model
class MaintenanceRequestLog(db.Model):
    __tablename__ = 'maintenance_request_logs'
    
    id = db.Column(db.Integer, primary_key=True)
    request_id = db.Column(db.Integer, db.ForeignKey('maintenance_requests.id'), nullable=False)
    action = db.Column(db.String(100), nullable=False)
    old_value = db.Column(db.String(200))
    new_value = db.Column(db.String(200))
    notes = db.Column(db.Text)
    performed_by = db.Column(db.Integer, db.ForeignKey('employees.id'))
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    
    # Relationships
    performer = db.relationship('Employee', foreign_keys=[performed_by])
    
    def to_dict(self):
        return {
            'id': self.id,
            'request_id': self.request_id,
            'action': self.action,
            'old_value': self.old_value,
            'new_value': self.new_value,
            'notes': self.notes,
            'performed_by': self.performed_by,
            'performer_name': self.performer.name if self.performer else None,
            'created_at': self.created_at.isoformat() if self.created_at else None
        }
