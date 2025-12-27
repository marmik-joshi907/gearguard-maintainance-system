import { useState, useEffect } from 'react';
import { X } from 'lucide-react';
import { departmentApi, teamApi, employeeApi } from '../services/api';

const EquipmentForm = ({ equipment, onSubmit, onClose }) => {
  const [formData, setFormData] = useState({
    name: '',
    serial_number: '',
    category: 'Other',
    purchase_date: '',
    warranty_expiry: '',
    location: '',
    notes: '',
    department_id: '',
    owner_id: '',
    maintenance_team_id: '',
    default_technician_id: '',
  });

  const [departments, setDepartments] = useState([]);
  const [teams, setTeams] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(false);

  const CATEGORIES = ['Machine', 'Vehicle', 'Computer', 'Tool', 'Other'];

  useEffect(() => {
    loadDropdownData();
  }, []);

  useEffect(() => {
    if (equipment) {
      setFormData({
        name: equipment.name || '',
        serial_number: equipment.serial_number || '',
        category: equipment.category || 'Other',
        purchase_date: equipment.purchase_date || '',
        warranty_expiry: equipment.warranty_expiry || '',
        location: equipment.location || '',
        notes: equipment.notes || '',
        department_id: equipment.department_id || '',
        owner_id: equipment.owner_id || '',
        maintenance_team_id: equipment.maintenance_team_id || '',
        default_technician_id: equipment.default_technician_id || '',
      });
    }
  }, [equipment]);

  const loadDropdownData = async () => {
    try {
      const [deptRes, teamRes, empRes] = await Promise.all([
        departmentApi.getAll(),
        teamApi.getAll(true),
        employeeApi.getAll(),
      ]);
      setDepartments(deptRes.data);
      setTeams(teamRes.data);
      setEmployees(empRes.data);
    } catch (error) {
      console.error('Failed to load dropdown data:', error);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  // Filter technicians based on selected team
  const getTeamTechnicians = () => {
    if (!formData.maintenance_team_id) return employees;
    const team = teams.find(t => t.id === parseInt(formData.maintenance_team_id));
    if (!team || !team.members) return employees;
    const memberIds = team.members.map(m => m.employee_id);
    return employees.filter(e => memberIds.includes(e.id));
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

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <h2 className="modal-title">
            {equipment ? 'Edit Equipment' : 'Add New Equipment'}
          </h2>
          <button className="modal-close" onClick={onClose}>
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <div className="form-group">
              <label className="form-label">Equipment Name *</label>
              <input
                type="text"
                name="name"
                className="form-input"
                value={formData.name}
                onChange={handleChange}
                placeholder="e.g., CNC Machine 01"
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Serial Number</label>
              <input
                type="text"
                name="serial_number"
                className="form-input"
                value={formData.serial_number}
                onChange={handleChange}
                placeholder="e.g., CNC-2024-001"
              />
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <div className="form-group">
              <label className="form-label">Category</label>
              <select
                name="category"
                className="form-select"
                value={formData.category}
                onChange={handleChange}
              >
                {CATEGORIES.map(cat => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Location</label>
              <input
                type="text"
                name="location"
                className="form-input"
                value={formData.location}
                onChange={handleChange}
                placeholder="e.g., Production Floor - Bay A"
              />
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <div className="form-group">
              <label className="form-label">Purchase Date</label>
              <input
                type="date"
                name="purchase_date"
                className="form-input"
                value={formData.purchase_date}
                onChange={handleChange}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Warranty Expiry</label>
              <input
                type="date"
                name="warranty_expiry"
                className="form-input"
                value={formData.warranty_expiry}
                onChange={handleChange}
              />
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <div className="form-group">
              <label className="form-label">Department</label>
              <select
                name="department_id"
                className="form-select"
                value={formData.department_id}
                onChange={handleChange}
              >
                <option value="">Select Department</option>
                {departments.map(d => (
                  <option key={d.id} value={d.id}>{d.name}</option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Owner (Employee)</label>
              <select
                name="owner_id"
                className="form-select"
                value={formData.owner_id}
                onChange={handleChange}
              >
                <option value="">No Owner</option>
                {employees.map(e => (
                  <option key={e.id} value={e.id}>{e.name}</option>
                ))}
              </select>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <div className="form-group">
              <label className="form-label">Maintenance Team</label>
              <select
                name="maintenance_team_id"
                className="form-select"
                value={formData.maintenance_team_id}
                onChange={handleChange}
              >
                <option value="">Select Team</option>
                {teams.map(t => (
                  <option key={t.id} value={t.id}>{t.name} ({t.specialization})</option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Default Technician</label>
              <select
                name="default_technician_id"
                className="form-select"
                value={formData.default_technician_id}
                onChange={handleChange}
              >
                <option value="">Select Technician</option>
                {getTeamTechnicians().map(e => (
                  <option key={e.id} value={e.id}>{e.name}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Notes</label>
            <textarea
              name="notes"
              className="form-textarea"
              value={formData.notes}
              onChange={handleChange}
              placeholder="Additional notes about this equipment..."
            />
          </div>

          <div className="modal-footer">
            <button type="button" className="btn btn-secondary" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? 'Saving...' : (equipment ? 'Update Equipment' : 'Add Equipment')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EquipmentForm;
