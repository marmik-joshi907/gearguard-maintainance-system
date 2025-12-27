import { useState, useEffect } from 'react';
import { MapPin, Calendar, Shield, Wrench, AlertTriangle, Trash2, Edit } from 'lucide-react';

const EquipmentCard = ({ equipment, onViewRequests, onEdit, onDelete, onViewDetails }) => {
  const getInitials = (name) => {
    if (!name) return '?';
    return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
  };

  const isWarrantyExpired = () => {
    if (!equipment.warranty_expiry) return false;
    return new Date(equipment.warranty_expiry) < new Date();
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return 'N/A';
    return new Date(dateStr).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  return (
    <div className={`equipment-card ${equipment.is_scrapped ? 'scrapped' : ''}`}>
      <div 
        className="equipment-header" 
        onClick={() => onViewDetails && onViewDetails(equipment)}
        style={{ cursor: 'pointer' }}
      >
        <div>
          <h3 className="equipment-name">{equipment.name}</h3>
          <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
            {equipment.serial_number || 'No Serial Number'}
          </p>
        </div>
        <span className="equipment-category">{equipment.category || 'Other'}</span>
      </div>

      <div className="equipment-details">
        {equipment.location && (
          <div className="equipment-detail">
            <MapPin size={16} />
            <span>{equipment.location}</span>
          </div>
        )}
        {equipment.department_name && (
          <div className="equipment-detail">
            <Shield size={16} />
            <span>{equipment.department_name}</span>
          </div>
        )}
        {equipment.warranty_expiry && (
          <div className="equipment-detail" style={{ 
            color: isWarrantyExpired() ? 'var(--accent-red)' : 'var(--text-secondary)' 
          }}>
            <Calendar size={16} />
            <span>
              Warranty: {formatDate(equipment.warranty_expiry)}
              {isWarrantyExpired() && ' (Expired)'}
            </span>
          </div>
        )}
        {equipment.maintenance_team_name && (
          <div className="equipment-detail">
            <Wrench size={16} />
            <span>{equipment.maintenance_team_name}</span>
          </div>
        )}
      </div>

      {equipment.is_scrapped && (
        <div className="overdue-badge" style={{ marginBottom: '1rem' }}>
          <AlertTriangle size={12} />
          Equipment Scrapped
        </div>
      )}

      <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
        <button 
          className="smart-button" 
          onClick={() => onViewRequests && onViewRequests(equipment)}
        >
          <Wrench size={16} />
          Maintenance
          <span className="smart-button-count">{equipment.open_request_count || 0}</span>
        </button>
        
        {!equipment.is_scrapped && (
          <>
            <button 
              className="btn btn-secondary btn-sm"
              onClick={() => onEdit && onEdit(equipment)}
            >
              <Edit size={14} />
              Edit
            </button>
            <button 
              className="btn btn-danger btn-sm"
              onClick={() => onDelete && onDelete(equipment)}
            >
              <Trash2 size={14} />
            </button>
          </>
        )}
      </div>
    </div>
  );
};

const EquipmentList = ({ equipment, onViewRequests, onEdit, onDelete, onViewDetails, loading }) => {
  if (loading) {
    return (
      <div className="loading">
        <div className="spinner"></div>
      </div>
    );
  }

  if (!equipment || equipment.length === 0) {
    return (
      <div className="empty-state">
        <h3>No Equipment Found</h3>
        <p>Add your first piece of equipment to get started.</p>
      </div>
    );
  }

  return (
    <div className="equipment-grid">
      {equipment.map((item) => (
        <EquipmentCard
          key={item.id}
          equipment={item}
          onViewRequests={onViewRequests}
          onEdit={onEdit}
          onDelete={onDelete}
          onViewDetails={onViewDetails}
        />
      ))}
    </div>
  );
};

export default EquipmentList;
