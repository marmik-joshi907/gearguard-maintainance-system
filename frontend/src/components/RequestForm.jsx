import { useState, useEffect } from 'react';
import { X } from 'lucide-react';
import { equipmentApi, teamApi, employeeApi } from '../services/api';

const RequestForm = ({ request, onSubmit, onClose }) => {
  const [formData, setFormData] = useState({
    subject: '',
    description: '',
    request_type: 'Corrective',
    priority: 'Medium',
    equipment_id: '',
    team_id: '',
    assigned_to: '',
    scheduled_date: '',
    due_date: '',
  });

  const [equipment, setEquipment] = useState([]);
  const [teams, setTeams] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadDropdownData();
  }, []);

  useEffect(() => {
    if (request) {
      setFormData({
        subject: request.subject || '',
        description: request.description || '',
        request_type: request.request_type || 'Corrective',
        priority: request.priority || 'Medium',
        equipment_id: request.equipment_id || '',
        team_id: request.team_id || '',
        assigned_to: request.assigned_to || '',
        scheduled_date: request.scheduled_date || '',
        due_date: request.due_date || '',
      });
    }
  }, [request]);

  const loadDropdownData = async () => {
    try {
      const [equipRes, teamRes, empRes] = await Promise.all([
        equipmentApi.getAll(),
        teamApi.getAll(true),
        employeeApi.getAll(),
      ]);
      setEquipment(equipRes.data);
      setTeams(teamRes.data);
      setEmployees(empRes.data);
    } catch (error) {
      console.error('Failed to load dropdown data:', error);
    }
  };

  // Auto-fill logic when equipment is selected
  const handleEquipmentChange = (equipmentId) => {
    setFormData(prev => ({ ...prev, equipment_id: equipmentId }));

    const selectedEquipment = equipment.find(e => e.id === parseInt(equipmentId));
    if (selectedEquipment) {
      setFormData(prev => ({
        ...prev,
        equipment_id: equipmentId,
        team_id: selectedEquipment.maintenance_team_id || prev.team_id,
        assigned_to: selectedEquipment.default_technician_id || prev.assigned_to,
      }));
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    if (name === 'equipment_id') {
      handleEquipmentChange(value);
    } else {
      setFormData(prev => ({ ...prev, [name]: value }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await onSubmit(formData);
      onClose();
    } catch (error) {
      console.error('Failed to submit:', error);
    } finally {
      setLoading(false);
    }
  };

  // Filter employees based on selected team
  const getTeamMembers = () => {
    if (!formData.team_id) return employees;
    const team = teams.find(t => t.id === parseInt(formData.team_id));
    if (!team || !team.members) return employees;
    const memberIds = team.members.map(m => m.employee_id);
    return employees.filter(e => memberIds.includes(e.id));
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <h2 className="modal-title">
            {request ? 'Edit Request' : 'New Maintenance Request'}
          </h2>
          <button className="modal-close" onClick={onClose}>
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Subject *</label>
            <input
              type="text"
              name="subject"
              className="form-input"
              value={formData.subject}
              onChange={handleChange}
              placeholder="What is wrong? e.g., Leaking Oil"
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label">Description</label>
            <textarea
              name="description"
              className="form-textarea"
              value={formData.description}
              onChange={handleChange}
              placeholder="Provide more details about the issue..."
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <div className="form-group">
              <label className="form-label">Request Type *</label>
              <select
                name="request_type"
                className="form-select"
                value={formData.request_type}
                onChange={handleChange}
              >
                <option value="Corrective">Corrective (Breakdown)</option>
                <option value="Preventive">Preventive (Routine Checkup)</option>
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Priority</label>
              <select
                name="priority"
                className="form-select"
                value={formData.priority}
                onChange={handleChange}
              >
                <option value="Low">Low</option>
                <option value="Medium">Medium</option>
                <option value="High">High</option>
                <option value="Critical">Critical</option>
              </select>
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Equipment *</label>
            <select
              name="equipment_id"
              className="form-select"
              value={formData.equipment_id}
              onChange={handleChange}
              required
            >
              <option value="">Select Equipment</option>
              {equipment.map(e => (
                <option key={e.id} value={e.id}>
                  {e.name} {e.serial_number ? `(${e.serial_number})` : ''}
                </option>
              ))}
            </select>
            <small style={{ color: 'var(--text-muted)', fontSize: '0.75rem' }}>
              Team and technician will be auto-filled based on equipment
            </small>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <div className="form-group">
              <label className="form-label">Maintenance Team</label>
              <select
                name="team_id"
                className="form-select"
                value={formData.team_id}
                onChange={handleChange}
              >
                <option value="">Select Team</option>
                {teams.map(t => (
                  <option key={t.id} value={t.id}>{t.name}</option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Assign To</label>
              <select
                name="assigned_to"
                className="form-select"
                value={formData.assigned_to}
                onChange={handleChange}
              >
                <option value="">Unassigned</option>
                {getTeamMembers().map(e => (
                  <option key={e.id} value={e.id}>{e.name}</option>
                ))}
              </select>
            </div>
          </div>

          {formData.request_type === 'Preventive' && (
            <div className="form-group">
              <label className="form-label">Scheduled Date</label>
              <input
                type="date"
                name="scheduled_date"
                className="form-input"
                value={formData.scheduled_date}
                onChange={handleChange}
              />
            </div>
          )}

          <div className="form-group">
            <label className="form-label">Due Date</label>
            <input
              type="date"
              name="due_date"
              className="form-input"
              value={formData.due_date}
              onChange={handleChange}
            />
          </div>

          <div className="modal-footer">
            <button type="button" className="btn btn-secondary" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? 'Saving...' : (request ? 'Update Request' : 'Create Request')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default RequestForm;
