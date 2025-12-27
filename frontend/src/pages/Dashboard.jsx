import { useState, useEffect } from 'react';
import { 
  ClipboardList, 
  Monitor, 
  Users, 
  AlertTriangle,
  Plus,
  ArrowRight
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { requestApi, equipmentApi, teamApi } from '../services/api';
import RequestDetailModal from '../components/RequestDetailModal';

const Dashboard = () => {
  const [stats, setStats] = useState(null);
  const [recentRequests, setRecentRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedRequest, setSelectedRequest] = useState(null);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      const [statsRes, requestsRes] = await Promise.all([
        requestApi.getStats(),
        requestApi.getAll({ limit: 5 }),
      ]);
      setStats(statsRes.data);
      setRecentRequests(requestsRes.data.slice(0, 5));
    } catch (error) {
      console.error('Failed to load dashboard:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="loading">
        <div className="spinner"></div>
      </div>
    );
  }

  const totalRequests = stats ? Object.values(stats.by_stage).reduce((a, b) => a + b, 0) : 0;

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Dashboard</h1>
        <Link to="/kanban" className="btn btn-primary">
          <Plus size={18} />
          New Request
        </Link>
      </div>

      {/* Stats Grid */}
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon blue">
            <ClipboardList size={24} />
          </div>
          <div className="stat-content">
            <h3>{totalRequests}</h3>
            <p>Total Requests</p>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon orange">
            <Monitor size={24} />
          </div>
          <div className="stat-content">
            <h3>{stats?.by_stage?.['In Progress'] || 0}</h3>
            <p>In Progress</p>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon green">
            <Users size={24} />
          </div>
          <div className="stat-content">
            <h3>{stats?.by_stage?.['Repaired'] || 0}</h3>
            <p>Completed</p>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon red">
            <AlertTriangle size={24} />
          </div>
          <div className="stat-content">
            <h3>{stats?.overdue_count || 0}</h3>
            <p>Overdue</p>
          </div>
        </div>
      </div>

      {/* Quick Links */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1.5rem', marginBottom: '2rem' }}>
        <Link to="/kanban" className="card" style={{ textDecoration: 'none', transition: 'all 0.2s' }}>
          <h3 style={{ marginBottom: '0.5rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            Kanban Board
            <ArrowRight size={20} color="var(--accent-blue)" />
          </h3>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>
            Manage requests with drag & drop. View all stages at once.
          </p>
        </Link>

        <Link to="/calendar" className="card" style={{ textDecoration: 'none', transition: 'all 0.2s' }}>
          <h3 style={{ marginBottom: '0.5rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            Maintenance Calendar
            <ArrowRight size={20} color="var(--accent-blue)" />
          </h3>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>
            Schedule preventive maintenance. View upcoming tasks.
          </p>
        </Link>

        <Link to="/equipment" className="card" style={{ textDecoration: 'none', transition: 'all 0.2s' }}>
          <h3 style={{ marginBottom: '0.5rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            Equipment Library
            <ArrowRight size={20} color="var(--accent-blue)" />
          </h3>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>
            Track all company assets. View warranty & maintenance info.
          </p>
        </Link>
      </div>

      {/* Recent Requests */}
      <div className="card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
          <h3>Recent Requests</h3>
          <Link to="/kanban" style={{ color: 'var(--accent-blue)', fontSize: '0.875rem' }}>
            View All
          </Link>
        </div>
        
        {recentRequests.length > 0 ? (
          <div className="table-container">
            <table className="table">
              <thead>
                <tr>
                  <th>Subject</th>
                  <th>Equipment</th>
                  <th>Stage</th>
                  <th>Priority</th>
                </tr>
              </thead>
              <tbody>
                {recentRequests.map(req => (
                  <tr 
                    key={req.id} 
                    onClick={() => setSelectedRequest(req)}
                    style={{ cursor: 'pointer' }}
                  >
                    <td>
                      {req.subject}
                      {req.is_overdue && (
                        <span className="overdue-badge" style={{ marginLeft: '0.5rem' }}>
                          Overdue
                        </span>
                      )}
                    </td>
                    <td>{req.equipment_name}</td>
                    <td>
                      <span style={{ 
                        padding: '0.25rem 0.5rem',
                        borderRadius: '4px',
                        fontSize: '0.75rem',
                        background: req.stage === 'New' ? 'rgba(59, 130, 246, 0.2)' :
                                   req.stage === 'In Progress' ? 'rgba(245, 158, 11, 0.2)' :
                                   req.stage === 'Repaired' ? 'rgba(16, 185, 129, 0.2)' :
                                   'rgba(239, 68, 68, 0.2)'
                      }}>
                        {req.stage}
                      </span>
                    </td>
                    <td>
                      <span className={`priority-badge priority-${(req.priority || 'medium').toLowerCase()}`}>
                        {req.priority}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="empty-state">
            <p>No requests yet. Create your first maintenance request!</p>
          </div>
        )}
      </div>

      {/* Request Detail Modal */}
      {selectedRequest && (
        <RequestDetailModal 
          request={selectedRequest} 
          onClose={() => setSelectedRequest(null)} 
        />
      )}
    </div>
  );
};

export default Dashboard;
