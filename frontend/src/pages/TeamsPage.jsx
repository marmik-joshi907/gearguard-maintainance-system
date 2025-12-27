import { useState, useEffect } from 'react';
import { Plus, Users, X } from 'lucide-react';
import { teamApi, employeeApi } from '../services/api';

const TeamsPage = () => {
  const [teams, setTeams] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [selectedTeam, setSelectedTeam] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    specialization: '',
    description: '',
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const [teamsRes, empRes] = await Promise.all([
        teamApi.getAll(true),
        employeeApi.getAll(),
      ]);
      setTeams(teamsRes.data);
      setEmployees(empRes.data);
    } catch (error) {
      console.error('Failed to load data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (selectedTeam) {
        await teamApi.update(selectedTeam.id, formData);
      } else {
        await teamApi.create(formData);
      }
      await loadData();
      setShowForm(false);
      setSelectedTeam(null);
      setFormData({ name: '', specialization: '', description: '' });
    } catch (error) {
      console.error('Failed to save team:', error);
    }
  };

  const handleEdit = (team) => {
    setSelectedTeam(team);
    setFormData({
      name: team.name,
      specialization: team.specialization || '',
      description: team.description || '',
    });
    setShowForm(true);
  };

  const handleAddMember = async (teamId, employeeId) => {
    try {
      await teamApi.addMember(teamId, { employee_id: employeeId });
      await loadData();
    } catch (error) {
      console.error('Failed to add member:', error);
    }
  };

  const handleRemoveMember = async (teamId, memberId) => {
    try {
      await teamApi.removeMember(teamId, memberId);
      await loadData();
    } catch (error) {
      console.error('Failed to remove member:', error);
    }
  };

  if (loading) {
    return (
      <div className="loading">
        <div className="spinner"></div>
      </div>
    );
  }

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Maintenance Teams</h1>
        <button 
          className="btn btn-primary" 
          onClick={() => {
            setSelectedTeam(null);
            setFormData({ name: '', specialization: '', description: '' });
            setShowForm(true);
          }}
        >
          <Plus size={18} />
          Add Team
        </button>
      </div>

      <div style={{ display: 'grid', gap: '1.5rem' }}>
        {teams.map(team => (
          <div key={team.id} className="card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1rem' }}>
              <div>
                <h3 style={{ marginBottom: '0.25rem' }}>{team.name}</h3>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>
                  {team.specialization}
                </p>
              </div>
              <div style={{ display: 'flex', gap: '0.5rem' }}>
                <span style={{ 
                  padding: '0.25rem 0.75rem', 
                  background: 'var(--bg-card)', 
                  borderRadius: '9999px',
                  fontSize: '0.75rem'
                }}>
                  {team.member_count} members
                </span>
                <span style={{ 
                  padding: '0.25rem 0.75rem', 
                  background: 'rgba(245, 158, 11, 0.2)', 
                  borderRadius: '9999px',
                  fontSize: '0.75rem',
                  color: 'var(--accent-orange)'
                }}>
                  {team.open_requests} open
                </span>
                <button className="btn btn-secondary btn-sm" onClick={() => handleEdit(team)}>
                  Edit
                </button>
              </div>
            </div>

            {team.description && (
              <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem', marginBottom: '1rem' }}>
                {team.description}
              </p>
            )}

            <div>
              <h4 style={{ fontSize: '0.875rem', marginBottom: '0.75rem', color: 'var(--text-secondary)' }}>
                Team Members
              </h4>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                {team.members && team.members.map(member => (
                  <div 
                    key={member.id} 
                    style={{ 
                      display: 'flex', 
                      alignItems: 'center', 
                      gap: '0.5rem',
                      padding: '0.5rem 0.75rem',
                      background: member.is_default_technician ? 'rgba(59, 130, 246, 0.2)' : 'var(--bg-card)',
                      borderRadius: '8px',
                      border: member.is_default_technician ? '1px solid var(--accent-blue)' : 'none'
                    }}
                  >
                    <div className="avatar" style={{ width: '24px', height: '24px', fontSize: '0.65rem' }}>
                      {member.employee_name?.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)}
                    </div>
                    <span style={{ fontSize: '0.875rem' }}>{member.employee_name}</span>
                    {member.is_default_technician && (
                      <span style={{ 
                        fontSize: '0.65rem', 
                        color: 'var(--accent-blue)',
                        fontWeight: '600'
                      }}>
                        DEFAULT
                      </span>
                    )}
                    <button 
                      onClick={() => handleRemoveMember(team.id, member.id)}
                      style={{ 
                        background: 'none', 
                        border: 'none', 
                        color: 'var(--text-muted)',
                        cursor: 'pointer',
                        padding: '0.25rem'
                      }}
                    >
                      <X size={14} />
                    </button>
                  </div>
                ))}
                
                <select
                  className="form-select"
                  style={{ width: 'auto', padding: '0.5rem 1rem', fontSize: '0.875rem' }}
                  onChange={(e) => {
                    if (e.target.value) {
                      handleAddMember(team.id, parseInt(e.target.value));
                      e.target.value = '';
                    }
                  }}
                >
                  <option value="">+ Add Member</option>
                  {employees
                    .filter(emp => !team.members?.some(m => m.employee_id === emp.id))
                    .map(emp => (
                      <option key={emp.id} value={emp.id}>{emp.name}</option>
                    ))
                  }
                </select>
              </div>
            </div>
          </div>
        ))}
      </div>

      {showForm && (
        <div className="modal-overlay" onClick={() => setShowForm(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h2 className="modal-title">
                {selectedTeam ? 'Edit Team' : 'Create Team'}
              </h2>
              <button className="modal-close" onClick={() => setShowForm(false)}>
                <X size={20} />
              </button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label className="form-label">Team Name *</label>
                <input
                  type="text"
                  className="form-input"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  required
                />
              </div>
              <div className="form-group">
                <label className="form-label">Specialization</label>
                <input
                  type="text"
                  className="form-input"
                  value={formData.specialization}
                  onChange={(e) => setFormData({ ...formData, specialization: e.target.value })}
                  placeholder="e.g., Electrical Systems"
                />
              </div>
              <div className="form-group">
                <label className="form-label">Description</label>
                <textarea
                  className="form-textarea"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                />
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setShowForm(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  {selectedTeam ? 'Update' : 'Create'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default TeamsPage;
