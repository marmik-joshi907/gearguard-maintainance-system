from app import db
from app.models import (
    MaintenanceRequest, MaintenanceRequestLog, Equipment,
    RequestStage
)
from datetime import datetime, date


class WorkflowService:
    """
    Business logic for maintenance request workflows.
    Handles stage transitions, scrap logic, and automation.
    """
    
    # Valid stage transitions
    VALID_TRANSITIONS = {
        RequestStage.NEW: [RequestStage.IN_PROGRESS, RequestStage.SCRAP],
        RequestStage.IN_PROGRESS: [RequestStage.NEW, RequestStage.REPAIRED, RequestStage.SCRAP],
        RequestStage.REPAIRED: [RequestStage.IN_PROGRESS],  # Can reopen if needed
        RequestStage.SCRAP: []  # Terminal state
    }
    
    @classmethod
    def transition_stage(cls, request_obj, new_stage, performed_by=None, notes=None, duration_hours=None):
        """
        Transition a request to a new stage with validation and side effects.
        
        Flow 1 (Breakdown):
        1. NEW -> IN_PROGRESS (when technician picks it up)
        2. IN_PROGRESS -> REPAIRED (when work is done)
        
        Flow 2 (Routine Checkup):
        1. NEW -> IN_PROGRESS -> REPAIRED
        
        Scrap Logic:
        - Any -> SCRAP marks equipment as unusable
        """
        old_stage = request_obj.stage
        
        # Validate transition
        if new_stage not in cls.VALID_TRANSITIONS.get(old_stage, []):
            # Allow same stage (no-op)
            if old_stage == new_stage:
                return {'success': True, 'message': 'No change'}
            return {
                'success': False,
                'error': f'Invalid transition from {old_stage.value} to {new_stage.value}'
            }
        
        # Apply the transition
        request_obj.stage = new_stage
        
        # Handle stage-specific logic
        if new_stage == RequestStage.IN_PROGRESS:
            cls._handle_in_progress(request_obj, performed_by)
        
        elif new_stage == RequestStage.REPAIRED:
            cls._handle_repaired(request_obj, duration_hours)
        
        elif new_stage == RequestStage.SCRAP:
            cls._handle_scrap(request_obj, notes)
        
        # Log the transition
        log = MaintenanceRequestLog(
            request_id=request_obj.id,
            action='Stage Change',
            old_value=old_stage.value,
            new_value=new_stage.value,
            notes=notes,
            performed_by=performed_by
        )
        db.session.add(log)
        db.session.commit()
        
        return {'success': True, 'message': f'Stage changed to {new_stage.value}'}
    
    @classmethod
    def _handle_in_progress(cls, request_obj, performed_by):
        """Handle transition to In Progress"""
        # Auto-assign if not already assigned and performed_by is provided
        if not request_obj.assigned_to and performed_by:
            request_obj.assigned_to = performed_by
    
    @classmethod
    def _handle_repaired(cls, request_obj, duration_hours):
        """Handle transition to Repaired"""
        request_obj.completed_date = datetime.utcnow()
        if duration_hours:
            request_obj.duration_hours = duration_hours
        request_obj.is_overdue = False
    
    @classmethod
    def _handle_scrap(cls, request_obj, notes):
        """
        Handle transition to Scrap.
        Marks the associated equipment as scrapped.
        """
        equipment = request_obj.equipment
        if equipment:
            equipment.is_scrapped = True
            equipment.scrap_date = date.today()
            equipment.scrap_notes = notes or f'Scrapped via maintenance request #{request_obj.id}'
            
            # Log equipment scrap
            log = MaintenanceRequestLog(
                request_id=request_obj.id,
                action='Equipment Scrapped',
                new_value=f'Equipment "{equipment.name}" marked as scrapped',
                notes=notes
            )
            db.session.add(log)
    
    @classmethod
    def auto_fill_from_equipment(cls, equipment_id):
        """
        Get auto-fill data when equipment is selected.
        Returns team_id and default_technician_id from equipment.
        """
        equipment = Equipment.query.get(equipment_id)
        if not equipment:
            return None
        
        return {
            'equipment_id': equipment.id,
            'equipment_name': equipment.name,
            'equipment_category': equipment.category.value if equipment.category else None,
            'team_id': equipment.maintenance_team_id,
            'team_name': equipment.maintenance_team.name if equipment.maintenance_team else None,
            'default_technician_id': equipment.default_technician_id,
            'default_technician_name': (
                equipment.default_technician.name 
                if equipment.default_technician else None
            )
        }
    
    @classmethod
    def check_and_update_overdue(cls):
        """
        Batch update overdue flags for all requests.
        Should be run periodically (e.g., daily cron job).
        """
        today = date.today()
        
        # Mark overdue
        overdue_updated = MaintenanceRequest.query.filter(
            MaintenanceRequest.due_date < today,
            MaintenanceRequest.stage.in_([RequestStage.NEW, RequestStage.IN_PROGRESS]),
            MaintenanceRequest.is_overdue == False
        ).update({'is_overdue': True}, synchronize_session=False)
        
        # Clear overdue flag for completed
        cleared = MaintenanceRequest.query.filter(
            MaintenanceRequest.stage.in_([RequestStage.REPAIRED, RequestStage.SCRAP]),
            MaintenanceRequest.is_overdue == True
        ).update({'is_overdue': False}, synchronize_session=False)
        
        db.session.commit()
        
        return {
            'marked_overdue': overdue_updated,
            'cleared': cleared
        }
