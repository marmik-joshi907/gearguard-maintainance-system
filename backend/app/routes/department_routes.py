from flask import Blueprint, request, jsonify
from app import db
from app.models import Department

department_bp = Blueprint('departments', __name__)


@department_bp.route('', methods=['GET'])
def get_departments():
    """Get all departments"""
    departments = Department.query.all()
    return jsonify([d.to_dict() for d in departments])


@department_bp.route('/<int:id>', methods=['GET'])
def get_department(id):
    """Get a specific department"""
    department = Department.query.get_or_404(id)
    return jsonify(department.to_dict())


@department_bp.route('', methods=['POST'])
def create_department():
    """Create a new department"""
    data = request.get_json()
    
    if not data.get('name'):
        return jsonify({'error': 'Department name is required'}), 400
    
    # Check for duplicate name
    existing = Department.query.filter_by(name=data['name']).first()
    if existing:
        return jsonify({'error': 'Department name already exists'}), 400
    
    department = Department(
        name=data['name'],
        description=data.get('description')
    )
    
    db.session.add(department)
    db.session.commit()
    
    return jsonify(department.to_dict()), 201


@department_bp.route('/<int:id>', methods=['PUT'])
def update_department(id):
    """Update a department"""
    department = Department.query.get_or_404(id)
    data = request.get_json()
    
    if 'name' in data:
        department.name = data['name']
    if 'description' in data:
        department.description = data['description']
    
    db.session.commit()
    return jsonify(department.to_dict())


@department_bp.route('/<int:id>', methods=['DELETE'])
def delete_department(id):
    """Delete a department"""
    department = Department.query.get_or_404(id)
    
    # Check if department has employees or equipment
    if department.employees.count() > 0:
        return jsonify({'error': 'Cannot delete department with employees'}), 400
    if department.equipment.count() > 0:
        return jsonify({'error': 'Cannot delete department with equipment'}), 400
    
    db.session.delete(department)
    db.session.commit()
    return jsonify({'message': 'Department deleted successfully'})
