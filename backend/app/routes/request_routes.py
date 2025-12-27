from flask import Blueprint, request, jsonify
from app import db
from app.models import MaintenanceRequest, MaintenanceRequestLog, Equipment
from app.services.workflow_service import WorkflowService
from datetime import datetime, date

request_bp = Blueprint('requests', __name__)


@request_bp.route('', methods=['GET'])
def get_requests():
    """Get all maintenance requests with filters"""
    query = MaintenanceRequest.query
    
    # Filter by stage (for Kanban) - now using string
    stage = request.args.get('stage')
    if stage:
        query = query.filter_by(stage=stage)
    
    # Filter by type (Corrective/Preventive) - now using string
    req_type = request.args.get('type')
    if req_type:
        query = query.filter_by(request_type=req_type)
    
    # Filter by equipment
    equipment_id = request.args.get('equipment_id', type=int)
    if equipment_id:
        query = query.filter_by(equipment_id=equipment_id)
    
    # Filter by team
    team_id = request.args.get('team_id', type=int)
    if team_id:
        query = query.filter_by(team_id=team_id)
    
    # Filter by assigned technician
    assigned_to = request.args.get('assigned_to', type=int)
    if assigned_to:
        query = query.filter_by(assigned_to=assigned_to)
    
    # Filter by date range (for Calendar view)
    start_date = request.args.get('start_date')
    end_date = request.args.get('end_date')
    if start_date:
        query = query.filter(MaintenanceRequest.scheduled_date >= start_date)
    if end_date:
        query = query.filter(MaintenanceRequest.scheduled_date <= end_date)
    
    # Filter overdue only
    overdue_only = request.args.get('overdue', 'false').lower() == 'true'
    if overdue_only:
        query = query.filter_by(is_overdue=True)
    
    # Order by priority and date
    requests = query.order_by(
        MaintenanceRequest.priority.desc(),
        MaintenanceRequest.created_at.desc()
    ).all()
    
    return jsonify([r.to_dict() for r in requests])


@request_bp.route('/kanban', methods=['GET'])
def get_kanban_data():
    """Get requests grouped by stage for Kanban board"""
    stages = {}
    stage_names = ['New', 'In Progress', 'Repaired', 'Scrap']
    for stage_name in stage_names:
        requests_list = MaintenanceRequest.query.filter_by(stage=stage_name).order_by(
            MaintenanceRequest.priority.desc(),
            MaintenanceRequest.created_at.desc()
        ).all()
        stages[stage_name] = [r.to_dict() for r in requests_list]
    
    return jsonify(stages)


@request_bp.route('/calendar', methods=['GET'])
def get_calendar_data():
    """Get preventive maintenance requests for calendar view"""
    # Get date range from query params
    start = request.args.get('start', date.today().replace(day=1).isoformat())
    end = request.args.get('end')
    
    query = MaintenanceRequest.query.filter(
        MaintenanceRequest.scheduled_date.isnot(None)
    )
    
    if start:
        query = query.filter(MaintenanceRequest.scheduled_date >= start)
    if end:
        query = query.filter(MaintenanceRequest.scheduled_date <= end)
    
    requests = query.order_by(MaintenanceRequest.scheduled_date).all()
    
    # Format for calendar
    events = [{
        'id': r.id,
        'title': r.subject,
        'date': r.scheduled_date.isoformat() if r.scheduled_date else None,
        'start': r.scheduled_date.isoformat() if r.scheduled_date else None,
        'type': r.request_type.value if r.request_type else None,
        'stage': r.stage.value if r.stage else None,
        'equipment': r.equipment.name if r.equipment else None,
        'assignee': r.assignee.name if r.assignee else None,
        'is_overdue': r.check_overdue(),
        'color': _get_stage_color(r.stage)
    } for r in requests]
    
    return jsonify(events)


def _get_stage_color(stage):
    """Get color for calendar event based on stage"""
    colors = {
        RequestStage.NEW: '#3B82F6',       # Blue
        RequestStage.IN_PROGRESS: '#F59E0B', # Orange
        RequestStage.REPAIRED: '#10B981',   # Green
        RequestStage.SCRAP: '#EF4444'       # Red
    }
    return colors.get(stage, '#6B7280')


@request_bp.route('/<int:id>', methods=['GET'])
def get_request(id):
    """Get a specific request with logs"""
    req = MaintenanceRequest.query.get_or_404(id)
    include_logs = request.args.get('include_logs', 'true').lower() == 'true'
    return jsonify(req.to_dict(include_logs=include_logs))


@request_bp.route('', methods=['POST'])
def create_request():
    """Create a new maintenance request with auto-fill logic"""
    data = request.get_json()
    
    if not data.get('subject'):
        return jsonify({'error': 'Subject is required'}), 400
    if not data.get('equipment_id'):
        return jsonify({'error': 'Equipment is required'}), 400
    
    equipment = Equipment.query.get_or_404(data['equipment_id'])
    
    # Use string values directly (defaults are in model)
    req_type = data.get('request_type') or 'Corrective'
    priority = data.get('priority') or 'Medium'
    
    # Auto-fill: Fetch team and technician from equipment
    team_id = data.get('team_id') or equipment.maintenance_team_id
    assigned_to = data.get('assigned_to') or equipment.default_technician_id
    
    maintenance_request = MaintenanceRequest(
        subject=data['subject'],
        description=data.get('description'),
        request_type=req_type,
        stage='New',
        priority=priority,
        equipment_id=data['equipment_id'],
        team_id=team_id,
        assigned_to=assigned_to,
        scheduled_date=data.get('scheduled_date'),
        due_date=data.get('due_date'),
        created_by=data.get('created_by')
    )
    
    db.session.add(maintenance_request)
    db.session.commit()
    
    # Log creation
    log = MaintenanceRequestLog(
        request_id=maintenance_request.id,
        action='Created',
        new_value=f'Request created: {data["subject"]}',
        performed_by=data.get('created_by')
    )
    db.session.add(log)
    db.session.commit()
    
    return jsonify(maintenance_request.to_dict()), 201


@request_bp.route('/<int:id>', methods=['PUT'])
def update_request(id):
    """Update a maintenance request"""
    req = MaintenanceRequest.query.get_or_404(id)
    data = request.get_json()
    
    # Track changes for logging
    changes = []
    
    # Update basic fields
    if 'subject' in data:
        changes.append(('Subject', req.subject, data['subject']))
        req.subject = data['subject']
    
    if 'description' in data:
        req.description = data['description']
    
    if 'priority' in data:
        try:
            new_priority = RequestPriority(data['priority'])
            if req.priority != new_priority:
                changes.append(('Priority', req.priority.value if req.priority else None, new_priority.value))
                req.priority = new_priority
        except ValueError:
            pass
    
    if 'assigned_to' in data:
        if req.assigned_to != data['assigned_to']:
            changes.append(('Assigned To', str(req.assigned_to), str(data['assigned_to'])))
            req.assigned_to = data['assigned_to']
    
    if 'scheduled_date' in data:
        req.scheduled_date = data['scheduled_date']
    
    if 'due_date' in data:
        req.due_date = data['due_date']
    
    if 'duration_hours' in data:
        if req.duration_hours != data['duration_hours']:
            changes.append(('Duration', str(req.duration_hours), str(data['duration_hours'])))
            req.duration_hours = data['duration_hours']
    
    db.session.commit()
    
    # Log changes
    performer = data.get('performed_by')
    for action, old_val, new_val in changes:
        log = MaintenanceRequestLog(
            request_id=id,
            action=f'{action} Changed',
            old_value=old_val,
            new_value=new_val,
            performed_by=performer
        )
        db.session.add(log)
    
    db.session.commit()
    
    return jsonify(req.to_dict())


@request_bp.route('/<int:id>/stage', methods=['PUT'])
def update_stage(id):
    """Update request stage (for Kanban drag & drop)"""
    req = MaintenanceRequest.query.get_or_404(id)
    data = request.get_json()
    
    if not data.get('stage'):
        return jsonify({'error': 'Stage is required'}), 400
    
    try:
        new_stage = RequestStage(data['stage'])
    except ValueError:
        return jsonify({'error': 'Invalid stage'}), 400
    
    old_stage = req.stage
    
    # Use workflow service for stage transition
    result = WorkflowService.transition_stage(
        req, 
        new_stage, 
        performed_by=data.get('performed_by'),
        notes=data.get('notes'),
        duration_hours=data.get('duration_hours')
    )
    
    if not result['success']:
        return jsonify({'error': result['error']}), 400
    
    return jsonify(req.to_dict(include_logs=True))


@request_bp.route('/<int:id>/assign', methods=['PUT'])
def assign_request(id):
    """Assign a technician to a request"""
    req = MaintenanceRequest.query.get_or_404(id)
    data = request.get_json()
    
    if not data.get('assigned_to'):
        return jsonify({'error': 'Technician ID is required'}), 400
    
    old_assignee = req.assigned_to
    req.assigned_to = data['assigned_to']
    
    # If assigning and stage is New, move to In Progress
    if req.stage == RequestStage.NEW:
        req.stage = RequestStage.IN_PROGRESS
    
    # Log assignment
    log = MaintenanceRequestLog(
        request_id=id,
        action='Assignment',
        old_value=str(old_assignee) if old_assignee else None,
        new_value=str(data['assigned_to']),
        notes=data.get('notes', 'Technician assigned'),
        performed_by=data.get('performed_by')
    )
    db.session.add(log)
    db.session.commit()
    
    return jsonify(req.to_dict())


@request_bp.route('/<int:id>', methods=['DELETE'])
def delete_request(id):
    """Delete a maintenance request"""
    req = MaintenanceRequest.query.get_or_404(id)
    
    # Only allow deletion of New requests
    if req.stage != RequestStage.NEW:
        return jsonify({
            'error': 'Can only delete requests in New stage'
        }), 400
    
    db.session.delete(req)
    db.session.commit()
    
    return jsonify({'message': 'Request deleted successfully'})


@request_bp.route('/<int:id>/logs', methods=['GET'])
def get_request_logs(id):
    """Get activity logs for a request"""
    req = MaintenanceRequest.query.get_or_404(id)
    logs = req.logs.order_by(MaintenanceRequestLog.created_at.desc()).all()
    return jsonify([log.to_dict() for log in logs])


# Statistics for dashboard/reports
@request_bp.route('/stats', methods=['GET'])
def get_stats():
    """Get request statistics for reports"""
    stats = {
        'by_stage': {},
        'by_type': {},
        'by_team': {},
        'overdue_count': 0
    }
    
    # Count by stage - using string values now
    stage_names = ['New', 'In Progress', 'Repaired', 'Scrap']
    for stage in stage_names:
        count = MaintenanceRequest.query.filter_by(stage=stage).count()
        stats['by_stage'][stage] = count
    
    # Count by type - using string values now
    type_names = ['Corrective', 'Preventive']
    for req_type in type_names:
        count = MaintenanceRequest.query.filter_by(request_type=req_type).count()
        stats['by_type'][req_type] = count
    
    # Overdue count
    stats['overdue_count'] = MaintenanceRequest.query.filter_by(is_overdue=True).count()
    
    return jsonify(stats)
