from flask import Blueprint, request, jsonify
from app import db
from app.models import Equipment, MaintenanceRequest

equipment_bp = Blueprint('equipment', __name__)


@equipment_bp.route('', methods=['GET'])
def get_all_equipment():
    """Get all equipment with optional filters"""
    query = Equipment.query
    
    # Filter by department
    department_id = request.args.get('department_id', type=int)
    if department_id:
        query = query.filter_by(department_id=department_id)
    
    # Filter by owner (employee)
    owner_id = request.args.get('owner_id', type=int)
    if owner_id:
        query = query.filter_by(owner_id=owner_id)
    
    # Filter by category - use string comparison
    category = request.args.get('category')
    if category:
        query = query.filter_by(category=category)
    
    # Filter by maintenance team
    team_id = request.args.get('team_id', type=int)
    if team_id:
        query = query.filter_by(maintenance_team_id=team_id)
    
    # Exclude scrapped by default
    include_scrapped = request.args.get('include_scrapped', 'false').lower() == 'true'
    if not include_scrapped:
        query = query.filter_by(is_scrapped=False)
    
    # Search by name
    search = request.args.get('search')
    if search:
        query = query.filter(Equipment.name.ilike(f'%{search}%'))
    
    equipment = query.order_by(Equipment.name).all()
    return jsonify([e.to_dict() for e in equipment])


@equipment_bp.route('/<int:id>', methods=['GET'])
def get_equipment(id):
    """Get a specific equipment with details"""
    equipment = Equipment.query.get_or_404(id)
    include_requests = request.args.get('include_requests', 'false').lower() == 'true'
    return jsonify(equipment.to_dict(include_requests=include_requests))


@equipment_bp.route('', methods=['POST'])
def create_equipment():
    """Create new equipment"""
    data = request.get_json()
    
    # Debug: print received data
    print(f"Received equipment data: {data}")
    
    if not data:
        return jsonify({'error': 'No data provided'}), 400
    
    if not data.get('name'):
        return jsonify({'error': 'Equipment name is required', 'received': data}), 400
    
    # Helper to convert empty strings to None for integer fields
    def to_int_or_none(value):
        if value == '' or value is None:
            return None
        try:
            return int(value)
        except (ValueError, TypeError):
            return None
    
    # Check serial number uniqueness if provided
    serial_number = data.get('serial_number') or None
    if serial_number:
        existing = Equipment.query.filter_by(serial_number=serial_number).first()
        if existing:
            return jsonify({'error': 'Serial number already exists'}), 400
    
    # Parse category - just use the string value directly
    category = data.get('category') or None
    
    # Convert empty date strings to None
    purchase_date = data.get('purchase_date') or None
    warranty_expiry = data.get('warranty_expiry') or None
    
    equipment = Equipment(
        name=data['name'],
        serial_number=serial_number,
        category=category,
        purchase_date=purchase_date,
        warranty_expiry=warranty_expiry,
        location=data.get('location') or None,
        notes=data.get('notes') or None,
        department_id=to_int_or_none(data.get('department_id')),
        owner_id=to_int_or_none(data.get('owner_id')),
        maintenance_team_id=to_int_or_none(data.get('maintenance_team_id')),
        default_technician_id=to_int_or_none(data.get('default_technician_id'))
    )
    
    db.session.add(equipment)
    db.session.commit()
    
    return jsonify(equipment.to_dict()), 201


@equipment_bp.route('/<int:id>', methods=['PUT'])
def update_equipment(id):
    """Update equipment"""
    equipment = Equipment.query.get_or_404(id)
    data = request.get_json()
    
    # Update fields
    updatable_fields = [
        'name', 'serial_number', 'location', 'notes',
        'department_id', 'owner_id', 'maintenance_team_id', 
        'default_technician_id', 'purchase_date', 'warranty_expiry'
    ]
    
    for field in updatable_fields:
        if field in data:
            setattr(equipment, field, data[field])
    
    # Handle category separately
    if 'category' in data:
        try:
            equipment.category = EquipmentCategory(data['category'])
        except ValueError:
            return jsonify({'error': 'Invalid category'}), 400
    
    db.session.commit()
    return jsonify(equipment.to_dict())


@equipment_bp.route('/<int:id>', methods=['DELETE'])
def delete_equipment(id):
    """Delete equipment (only if no active requests)"""
    equipment = Equipment.query.get_or_404(id)
    
    # Check for active requests
    active_requests = equipment.maintenance_requests.filter(
        MaintenanceRequest.stage.in_(['New', 'In Progress'])
    ).count()
    
    if active_requests > 0:
        return jsonify({
            'error': f'Cannot delete equipment with {active_requests} active requests'
        }), 400
    
    db.session.delete(equipment)
    db.session.commit()
    return jsonify({'message': 'Equipment deleted successfully'})


# Smart Button: Get maintenance requests for specific equipment
@equipment_bp.route('/<int:id>/requests', methods=['GET'])
def get_equipment_requests(id):
    """Get all maintenance requests for a specific equipment (Smart Button)"""
    equipment = Equipment.query.get_or_404(id)
    
    # Filter by stage if provided
    stage = request.args.get('stage')
    query = equipment.maintenance_requests
    
    if stage:
        query = query.filter(MaintenanceRequest.stage == stage)
    
    # Order by created date descending
    requests = query.order_by(MaintenanceRequest.created_at.desc()).all()
    
    return jsonify({
        'equipment_id': id,
        'equipment_name': equipment.name,
        'open_count': equipment.get_open_request_count(),
        'total_count': len(requests),
        'requests': [r.to_dict() for r in requests]
    })


# Equipment categories for dropdown
@equipment_bp.route('/categories', methods=['GET'])
def get_categories():
    """Get all available equipment categories"""
    return jsonify([
        {'value': cat.value, 'label': cat.value} 
        for cat in EquipmentCategory
    ])
