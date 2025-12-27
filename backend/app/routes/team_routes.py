from flask import Blueprint, request, jsonify
from app import db
from app.models import MaintenanceTeam, TeamMember, Employee

team_bp = Blueprint('teams', __name__)


@team_bp.route('', methods=['GET'])
def get_teams():
    """Get all maintenance teams"""
    include_members = request.args.get('include_members', 'false').lower() == 'true'
    teams = MaintenanceTeam.query.filter_by(is_active=True).all()
    return jsonify([t.to_dict(include_members=include_members) for t in teams])


@team_bp.route('/<int:id>', methods=['GET'])
def get_team(id):
    """Get a specific team with members"""
    team = MaintenanceTeam.query.get_or_404(id)
    return jsonify(team.to_dict(include_members=True))


@team_bp.route('', methods=['POST'])
def create_team():
    """Create a new maintenance team"""
    data = request.get_json()
    
    if not data.get('name'):
        return jsonify({'error': 'Team name is required'}), 400
    
    team = MaintenanceTeam(
        name=data['name'],
        specialization=data.get('specialization'),
        description=data.get('description')
    )
    
    db.session.add(team)
    db.session.commit()
    
    return jsonify(team.to_dict()), 201


@team_bp.route('/<int:id>', methods=['PUT'])
def update_team(id):
    """Update a team"""
    team = MaintenanceTeam.query.get_or_404(id)
    data = request.get_json()
    
    if 'name' in data:
        team.name = data['name']
    if 'specialization' in data:
        team.specialization = data['specialization']
    if 'description' in data:
        team.description = data['description']
    if 'is_active' in data:
        team.is_active = data['is_active']
    
    db.session.commit()
    return jsonify(team.to_dict())


@team_bp.route('/<int:id>', methods=['DELETE'])
def delete_team(id):
    """Soft delete a team"""
    team = MaintenanceTeam.query.get_or_404(id)
    team.is_active = False
    db.session.commit()
    return jsonify({'message': 'Team deactivated successfully'})


# Team Member Management
@team_bp.route('/<int:team_id>/members', methods=['GET'])
def get_team_members(team_id):
    """Get all members of a team"""
    team = MaintenanceTeam.query.get_or_404(team_id)
    members = team.members.all()
    return jsonify([m.to_dict() for m in members])


@team_bp.route('/<int:team_id>/members', methods=['POST'])
def add_team_member(team_id):
    """Add an employee to a team"""
    team = MaintenanceTeam.query.get_or_404(team_id)
    data = request.get_json()
    
    if not data.get('employee_id'):
        return jsonify({'error': 'Employee ID is required'}), 400
    
    employee = Employee.query.get_or_404(data['employee_id'])
    
    # Check if already a member
    existing = TeamMember.query.filter_by(
        team_id=team_id, 
        employee_id=data['employee_id']
    ).first()
    
    if existing:
        return jsonify({'error': 'Employee is already a member of this team'}), 400
    
    # If setting as default, unset other defaults
    is_default = data.get('is_default_technician', False)
    if is_default:
        TeamMember.query.filter_by(team_id=team_id, is_default_technician=True).update(
            {'is_default_technician': False}
        )
    
    member = TeamMember(
        team_id=team_id,
        employee_id=data['employee_id'],
        is_default_technician=is_default
    )
    
    db.session.add(member)
    db.session.commit()
    
    return jsonify(member.to_dict()), 201


@team_bp.route('/<int:team_id>/members/<int:member_id>', methods=['DELETE'])
def remove_team_member(team_id, member_id):
    """Remove an employee from a team"""
    member = TeamMember.query.filter_by(
        id=member_id, 
        team_id=team_id
    ).first_or_404()
    
    db.session.delete(member)
    db.session.commit()
    
    return jsonify({'message': 'Member removed from team'})


@team_bp.route('/<int:team_id>/members/<int:member_id>/set-default', methods=['POST'])
def set_default_technician(team_id, member_id):
    """Set a member as the default technician for the team"""
    member = TeamMember.query.filter_by(
        id=member_id, 
        team_id=team_id
    ).first_or_404()
    
    # Unset other defaults
    TeamMember.query.filter_by(team_id=team_id, is_default_technician=True).update(
        {'is_default_technician': False}
    )
    
    member.is_default_technician = True
    db.session.commit()
    
    return jsonify(member.to_dict())
