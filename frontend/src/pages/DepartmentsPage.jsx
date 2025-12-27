import { useState, useEffect } from 'react';
import { Plus, X, Trash2, Edit } from 'lucide-react';
import { departmentApi } from '../services/api';

const DepartmentsPage = () => {
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [selectedDept, setSelectedDept] = useState(null);
  const [formData, setFormData] = useState({ name: '', description: '' });

  useEffect(() => {
    loadDepartments();
  }, []);

  const loadDepartments = async () => {
    setLoading(true);
    try {
      const response = await departmentApi.getAll();
      setDepartments(response.data);
    } catch (error) {
      console.error('Failed to load departments:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (selectedDept) {
        await departmentApi.update(selectedDept.id, formData);
      } else {
        await departmentApi.create(formData);
      }
      await loadDepartments();
      setShowForm(false);
      setSelectedDept(null);
      setFormData({ name: '', description: '' });
    } catch (error) {
      console.error('Failed to save department:', error);
    }
  };

  const handleEdit = (dept) => {
    setSelectedDept(dept);
    setFormData({ name: dept.name, description: dept.description || '' });
    setShowForm(true);
  };

  const handleDelete = async (dept) => {
    if (window.confirm(`Delete "${dept.name}"?`)) {
      try {
        await departmentApi.delete(dept.id);
        await loadDepartments();
      } catch (error) {
        console.error('Failed to delete:', error);
      }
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
        <h1 className="page-title">Departments</h1>
        <button 
          className="btn btn-primary" 
          onClick={() => {
            setSelectedDept(null);
            setFormData({ name: '', description: '' });
            setShowForm(true);
          }}
        >
          <Plus size={18} />
          Add Department
        </button>
      </div>

      <div className="table-container">
        <table className="table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Description</th>
              <th>Employees</th>
              <th>Equipment</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {departments.map(dept => (
              <tr key={dept.id}>
                <td style={{ fontWeight: '600' }}>{dept.name}</td>
                <td style={{ color: 'var(--text-secondary)' }}>{dept.description || '-'}</td>
                <td>{dept.employee_count}</td>
                <td>{dept.equipment_count}</td>
                <td>
                  <div style={{ display: 'flex', gap: '0.5rem' }}>
                    <button className="btn btn-secondary btn-sm" onClick={() => handleEdit(dept)}>
                      <Edit size={14} />
                    </button>
                    <button className="btn btn-danger btn-sm" onClick={() => handleDelete(dept)}>
                      <Trash2 size={14} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {showForm && (
        <div className="modal-overlay" onClick={() => setShowForm(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h2 className="modal-title">
                {selectedDept ? 'Edit Department' : 'Create Department'}
              </h2>
              <button className="modal-close" onClick={() => setShowForm(false)}>
                <X size={20} />
              </button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label className="form-label">Department Name *</label>
                <input
                  type="text"
                  className="form-input"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  required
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
                  {selectedDept ? 'Update' : 'Create'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default DepartmentsPage;
