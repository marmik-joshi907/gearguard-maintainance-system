from flask import Blueprint, request, jsonify
from app import db
from app.models import Employee

employee_bp = Blueprint('employees', __name__)


@employee_bp.route('', methods=['GET'])
def get_employees():
    """Get all employees with optional filters"""
    query = Employee.query.filter_by(is_active=True)
    
    # Filter by department
    department_id = request.args.get('department_id', type=int)
    if department_id:
        query = query.filter_by(department_id=department_id)
    
    employees = query.order_by(Employee.name).all()
    return jsonify([e.to_dict() for e in employees])


@employee_bp.route('/<int:id>', methods=['GET'])
def get_employee(id):
    """Get a specific employee"""
    employee = Employee.query.get_or_404(id)
    return jsonify(employee.to_dict())


@employee_bp.route('', methods=['POST'])
def create_employee():
    """Create a new employee"""
    data = request.get_json()
    
    if not data.get('name'):
        return jsonify({'error': 'Employee name is required'}), 400
    
    # Check for duplicate email
    if data.get('email'):
        existing = Employee.query.filter_by(email=data['email']).first()
        if existing:
            return jsonify({'error': 'Email already exists'}), 400
    
    employee = Employee(
        name=data['name'],
        email=data.get('email'),
        phone=data.get('phone'),
        job_title=data.get('job_title'),
        department_id=data.get('department_id')
    )
    
    db.session.add(employee)
    db.session.commit()
    
    return jsonify(employee.to_dict()), 201


@employee_bp.route('/<int:id>', methods=['PUT'])
def update_employee(id):
    """Update an employee"""
    employee = Employee.query.get_or_404(id)
    data = request.get_json()
    
    updatable_fields = ['name', 'email', 'phone', 'job_title', 'department_id', 'is_active']
    for field in updatable_fields:
        if field in data:
            setattr(employee, field, data[field])
    
    db.session.commit()
    return jsonify(employee.to_dict())


@employee_bp.route('/<int:id>', methods=['DELETE'])
def delete_employee(id):
    """Deactivate an employee (soft delete)"""
    employee = Employee.query.get_or_404(id)
    employee.is_active = False
    db.session.commit()
    return jsonify({'message': 'Employee deactivated successfully'})
