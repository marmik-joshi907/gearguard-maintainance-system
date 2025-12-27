"""
GearGuard - Flask Application Factory
"""
import os
import pymysql
from flask import Flask
from flask_sqlalchemy import SQLAlchemy
from flask_cors import CORS

# Initialize extensions
db = SQLAlchemy()


def ensure_database_exists():
    """Create the database if it doesn't exist"""
    try:
        conn = pymysql.connect(
            host='127.0.0.1',
            port=3307,
            user='root',
            password='marmik1409'
        )
        cursor = conn.cursor()
        cursor.execute("CREATE DATABASE IF NOT EXISTS gearguard CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci")
        conn.commit()
        cursor.close()
        conn.close()
        print("✓ Database 'gearguard' is ready")
    except Exception as e:
        print(f"Warning: Could not verify database: {e}")


def create_app(config_name='development'):
    """Application factory for creating Flask app instances"""
    # Ensure database exists before connecting
    ensure_database_exists()
    
    app = Flask(__name__)
    
    # Configuration
    if config_name == 'development':
        app.config['DEBUG'] = True
        app.config['SQLALCHEMY_DATABASE_URI'] = (
            os.environ.get('DATABASE_URL') or 
            'mysql+pymysql://root:marmik1409@127.0.0.1:3307/gearguard'
        )
    else:
        app.config['DEBUG'] = False
        app.config['SQLALCHEMY_DATABASE_URI'] = os.environ.get('DATABASE_URL', 
            'mysql+pymysql://root:marmik1409@127.0.0.1:3307/gearguard')
    
    app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False
    app.config['SECRET_KEY'] = os.environ.get('SECRET_KEY', 'dev-secret-key')
    
    # Initialize extensions with app
    db.init_app(app)
    CORS(app)
    
    # Register blueprints
    from app.routes.equipment_routes import equipment_bp
    from app.routes.team_routes import team_bp
    from app.routes.request_routes import request_bp
    from app.routes.department_routes import department_bp
    from app.routes.employee_routes import employee_bp
    
    app.register_blueprint(equipment_bp, url_prefix='/api/equipment')
    app.register_blueprint(team_bp, url_prefix='/api/teams')
    app.register_blueprint(request_bp, url_prefix='/api/requests')
    app.register_blueprint(department_bp, url_prefix='/api/departments')
    app.register_blueprint(employee_bp, url_prefix='/api/employees')
    
    # Create database tables
    with app.app_context():
        # Import models to register them with SQLAlchemy
        from app.models import (
            Department, Employee, MaintenanceTeam, TeamMember,
            Equipment, MaintenanceRequest, MaintenanceRequestLog
        )
        db.create_all()
        print("✓ Database tables created/verified")
    
    return app
