#!/usr/bin/env python
"""
GearGuard - Maintenance Management System
Entry point for the Flask application
"""
import os
from app import create_app, db
from app.models import (
    Department, Employee, MaintenanceTeam, TeamMember,
    Equipment, MaintenanceRequest, MaintenanceRequestLog
)

# Get configuration from environment or use default
config_name = os.environ.get('FLASK_ENV', 'development')
app = create_app(config_name)


@app.shell_context_processor
def make_shell_context():
    """Add models to flask shell context"""
    return {
        'db': db,
        'Department': Department,
        'Employee': Employee,
        'MaintenanceTeam': MaintenanceTeam,
        'TeamMember': TeamMember,
        'Equipment': Equipment,
        'MaintenanceRequest': MaintenanceRequest,
        'MaintenanceRequestLog': MaintenanceRequestLog
    }


if __name__ == '__main__':
    app.run(host='0.0.0.0', port=5000, debug=True)
