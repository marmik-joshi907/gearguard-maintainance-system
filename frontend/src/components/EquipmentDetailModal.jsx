import { X, MapPin, Calendar, User, Users as UsersIcon, Wrench, Tag, FileText } from 'lucide-react';

const EquipmentDetailModal = ({ equipment, onClose }) => {
  if (!equipment) return null;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={e => e.stopPropagation()} style={{ maxWidth: '700px' }}>
        <div className="modal-header">
          <h2 className="modal-title">Equipment Details</h2>
          <button className="modal-close" onClick={onClose}>
            <X size={20} />
          </button>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          {/* Name & Category */}
          <div>
            <h3 style={{ fontSize: '1.5rem', marginBottom: '0.75rem' }}>{equipment.name}</h3>
            <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
              {equipment.category && (
                <span style={{ 
                  padding: '0.375rem 0.75rem', 
                  borderRadius: '9999px', 
                  fontSize: '0.875rem',
                  background: 'var(--bg-card)',
                  fontWeight: '500'
                }}>
                  {equipment.category}
                </span>
              )}
              {equipment.is_scrapped && (
                <span style={{ 
                  padding: '0.375rem 0.75rem', 
                  borderRadius: '6px', 
                  fontSize: '0.875rem',
                  background: 'rgba(239, 68, 68, 0.2)',
                  color: 'var(--accent-red)',
                  fontWeight: '600'
                }}>
                  Scrapped
                </span>
              )}
            </div>
          </div>

          {/* Serial Number */}
          {equipment.serial_number && (
            <div style={{ background: 'var(--bg-card)', padding: '1rem', borderRadius: '8px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
                <Tag size={16} color="var(--accent-blue)" />
                <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>Serial Number</span>
              </div>
              <p style={{ fontWeight: '500', fontFamily: 'monospace' }}>{equipment.serial_number}</p>
            </div>
          )}

          {/* Details Grid */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '1rem' }}>
            <div style={{ background: 'var(--bg-card)', padding: '1rem', borderRadius: '8px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
                <MapPin size={16} color="var(--accent-purple)" />
                <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>Location</span>
              </div>
              <p style={{ fontWeight: '500' }}>{equipment.location || 'Not specified'}</p>
            </div>

            <div style={{ background: 'var(--bg-card)', padding: '1rem', borderRadius: '8px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
                <UsersIcon size={16} color="var(--accent-green)" />
                <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>Department</span>
              </div>
              <p style={{ fontWeight: '500' }}>{equipment.department_name || 'Not assigned'}</p>
            </div>

            <div style={{ background: 'var(--bg-card)', padding: '1rem', borderRadius: '8px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
                <User size={16} color="var(--accent-orange)" />
                <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>Owner</span>
              </div>
              <p style={{ fontWeight: '500' }}>{equipment.owner_name || 'No owner'}</p>
            </div>

            <div style={{ background: 'var(--bg-card)', padding: '1rem', borderRadius: '8px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
                <Wrench size={16} color="var(--accent-blue)" />
                <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>Maintenance Team</span>
              </div>
              <p style={{ fontWeight: '500' }}>{equipment.maintenance_team_name || 'Not assigned'}</p>
            </div>
          </div>

          {/* Dates */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '1rem' }}>
            <div style={{ background: 'var(--bg-card)', padding: '1rem', borderRadius: '8px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
                <Calendar size={16} color="var(--accent-green)" />
                <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>Purchase Date</span>
              </div>
              <p style={{ fontWeight: '500' }}>{equipment.purchase_date || 'Not recorded'}</p>
            </div>

            <div style={{ background: 'var(--bg-card)', padding: '1rem', borderRadius: '8px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
                <Calendar size={16} color={equipment.warranty_expiry && new Date(equipment.warranty_expiry) < new Date() ? 'var(--accent-red)' : 'var(--accent-orange)'} />
                <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>Warranty Expiry</span>
              </div>
              <p style={{ 
                fontWeight: '500',
                color: equipment.warranty_expiry && new Date(equipment.warranty_expiry) < new Date() ? 'var(--accent-red)' : 'inherit'
              }}>
                {equipment.warranty_expiry || 'No warranty info'}
              </p>
            </div>
          </div>

          {/* Default Technician */}
          {equipment.default_technician_name && (
            <div style={{ background: 'var(--bg-card)', padding: '1rem', borderRadius: '8px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
                <User size={16} color="var(--accent-purple)" />
                <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>Default Technician</span>
              </div>
              <p style={{ fontWeight: '500' }}>{equipment.default_technician_name}</p>
            </div>
          )}

          {/* Notes */}
          {equipment.notes && (
            <div style={{ background: 'var(--bg-card)', padding: '1rem', borderRadius: '8px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
                <FileText size={16} color="var(--text-secondary)" />
                <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>Notes</span>
              </div>
              <p style={{ whiteSpace: 'pre-wrap' }}>{equipment.notes}</p>
            </div>
          )}

          {/* Open Requests Count */}
          {equipment.open_request_count > 0 && (
            <div style={{ 
              background: 'linear-gradient(135deg, rgba(245, 158, 11, 0.1), rgba(239, 68, 68, 0.1))',
              padding: '1rem', 
              borderRadius: '8px',
              border: '1px solid var(--accent-orange)'
            }}>
              <p style={{ fontWeight: '500', color: 'var(--accent-orange)' }}>
                ⚠️ {equipment.open_request_count} open maintenance request{equipment.open_request_count > 1 ? 's' : ''}
              </p>
            </div>
          )}
        </div>

        <div className="modal-footer">
          <button className="btn btn-secondary" onClick={onClose}>
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

export default EquipmentDetailModal;
