import { useState, useEffect } from 'react';
import { Plus, Search, Filter } from 'lucide-react';
import EquipmentList from '../components/EquipmentList';
import EquipmentForm from '../components/EquipmentForm';
import RequestForm from '../components/RequestForm';
import EquipmentDetailModal from '../components/EquipmentDetailModal';
import { equipmentApi } from '../services/api';

const EquipmentPage = () => {
  const [equipment, setEquipment] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showEquipmentForm, setShowEquipmentForm] = useState(false);
  const [showRequestForm, setShowRequestForm] = useState(false);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [selectedEquipment, setSelectedEquipment] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [showScrapped, setShowScrapped] = useState(false);

  useEffect(() => {
    loadEquipment();
  }, [categoryFilter, showScrapped]);

  const loadEquipment = async () => {
    setLoading(true);
    try {
      const params = {};
      if (categoryFilter) params.category = categoryFilter;
      if (showScrapped) params.include_scrapped = true;
      
      const response = await equipmentApi.getAll(params);
      setEquipment(response.data);
    } catch (error) {
      console.error('Failed to load equipment:', error);
    } finally {
      setLoading(false);
    }
  };

  const filteredEquipment = equipment.filter(item =>
    item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (item.serial_number && item.serial_number.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  const handleViewRequests = (item) => {
    setSelectedEquipment(item);
    setShowRequestForm(true);
  };

  const handleEdit = (item) => {
    setSelectedEquipment(item);
    setShowEquipmentForm(true);
  };

  const handleViewDetails = (item) => {
    setSelectedEquipment(item);
    setShowDetailModal(true);
  };

  const handleDelete = async (item) => {
    if (window.confirm(`Are you sure you want to delete "${item.name}"?`)) {
      try {
        await equipmentApi.delete(item.id);
        await loadEquipment();
      } catch (error) {
        alert(error.response?.data?.error || 'Failed to delete equipment');
      }
    }
  };

  const handleSaveEquipment = async (data) => {
    try {
      if (selectedEquipment) {
        await equipmentApi.update(selectedEquipment.id, data);
      } else {
        await equipmentApi.create(data);
      }
      await loadEquipment();
      setShowEquipmentForm(false);
      setSelectedEquipment(null);
    } catch (error) {
      console.error('Failed to save equipment:', error);
      throw error;
    }
  };

  const handleCreateRequest = async (data) => {
    // This creates a request for the selected equipment
    try {
      const response = await fetch('http://localhost:5000/api/requests', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...data,
          equipment_id: selectedEquipment.id,
        }),
      });
      if (!response.ok) throw new Error('Failed to create request');
      setShowRequestForm(false);
      setSelectedEquipment(null);
    } catch (error) {
      console.error('Failed to create request:', error);
      throw error;
    }
  };

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Equipment</h1>
        <button 
          className="btn btn-primary" 
          onClick={() => {
            setSelectedEquipment(null);
            setShowEquipmentForm(true);
          }}
        >
          <Plus size={18} />
          Add Equipment
        </button>
      </div>

      {/* Filters */}
      <div className="card" style={{ marginBottom: '1.5rem' }}>
        <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', alignItems: 'center' }}>
          <div style={{ flex: 1, minWidth: '200px', position: 'relative' }}>
            <Search 
              size={18} 
              style={{ 
                position: 'absolute', 
                left: '12px', 
                top: '50%', 
                transform: 'translateY(-50%)',
                color: 'var(--text-muted)'
              }} 
            />
            <input
              type="text"
              className="form-input"
              placeholder="Search equipment..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              style={{ paddingLeft: '40px' }}
            />
          </div>

          <select 
            className="form-select" 
            style={{ width: 'auto' }}
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
          >
            <option value="">All Categories</option>
            <option value="Machine">Machine</option>
            <option value="Vehicle">Vehicle</option>
            <option value="Computer">Computer</option>
            <option value="Tool">Tool</option>
            <option value="Other">Other</option>
          </select>

          <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer' }}>
            <input
              type="checkbox"
              checked={showScrapped}
              onChange={(e) => setShowScrapped(e.target.checked)}
            />
            <span style={{ fontSize: '0.875rem' }}>Show Scrapped</span>
          </label>
        </div>
      </div>

      <EquipmentList
        equipment={filteredEquipment}
        onViewRequests={handleViewRequests}
        onEdit={handleEdit}
        onDelete={handleDelete}
        onViewDetails={handleViewDetails}
        loading={loading}
      />

      {showEquipmentForm && (
        <EquipmentForm
          equipment={selectedEquipment}
          onSubmit={handleSaveEquipment}
          onClose={() => {
            setShowEquipmentForm(false);
            setSelectedEquipment(null);
          }}
        />
      )}

      {showRequestForm && selectedEquipment && (
        <RequestForm
          request={{
            equipment_id: selectedEquipment.id,
            team_id: selectedEquipment.maintenance_team_id,
            assigned_to: selectedEquipment.default_technician_id,
          }}
          onSubmit={handleCreateRequest}
          onClose={() => {
            setShowRequestForm(false);
            setSelectedEquipment(null);
          }}
        />
      )}

      {/* Equipment Detail Modal */}
      {showDetailModal && selectedEquipment && (
        <EquipmentDetailModal
          equipment={selectedEquipment}
          onClose={() => {
            setShowDetailModal(false);
            setSelectedEquipment(null);
          }}
        />
      )}
    </div>
  );
};

export default EquipmentPage;
