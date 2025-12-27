import { X, Calendar, User, AlertTriangle, Clock, Wrench } from 'lucide-react';

const RequestDetailModal = ({ request, onClose }) => {
  if (!request) return null;

  const getStageColor = (stage) => {
    switch (stage) {
      case 'New': return 'rgba(59, 130, 246, 0.2)';
      case 'In Progress': return 'rgba(245, 158, 11, 0.2)';
      case 'Repaired': return 'rgba(16, 185, 129, 0.2)';
      case 'Scrap': return 'rgba(239, 68, 68, 0.2)';
      default: return 'rgba(148, 163, 184, 0.2)';
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={e => e.stopPropagation()} style={{ maxWidth: '700px' }}>
        <div className="modal-header">
          <h2 className="modal-title">Request Details</h2>
          <button className="modal-close" onClick={onClose}>
            <X size={20} />
          </button>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          {/* Subject & Status */}
          <div>
            <h3 style={{ fontSize: '1.25rem', marginBottom: '0.75rem' }}>{request.subject}</h3>
            <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
              <span style={{ 
                padding: '0.375rem 0.75rem', 
                borderRadius: '6px', 
                fontSize: '0.875rem',
                background: getStageColor(request.stage),
                fontWeight: '600'
              }}>
                {request.stage}
              </span>
              <span className={`priority-badge priority-${(request.priority || 'medium').toLowerCase()}`}>
                {request.priority}
              </span>
              <span style={{ 
                padding: '0.375rem 0.75rem', 
                borderRadius: '6px', 
                fontSize: '0.875rem',
                background: 'var(--bg-card)'
              }}>
                {request.request_type}
              </span>
              {request.is_overdue && (
                <span className="overdue-badge">
                  <AlertTriangle size={12} /> Overdue
                </span>
              )}
            </div>
          </div>

          {/* Description */}
          {request.description && (
            <div>
              <label style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '0.5rem' }}>
                Description
              </label>
              <p style={{ background: 'var(--bg-card)', padding: '1rem', borderRadius: '8px' }}>
                {request.description}
              </p>
            </div>
          )}

          {/* Details Grid */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '1rem' }}>
            <div style={{ background: 'var(--bg-card)', padding: '1rem', borderRadius: '8px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
                <Wrench size={16} color="var(--accent-blue)" />
                <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>Equipment</span>
              </div>
              <p style={{ fontWeight: '500' }}>{request.equipment_name || 'N/A'}</p>
            </div>

            <div style={{ background: 'var(--bg-card)', padding: '1rem', borderRadius: '8px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
                <User size={16} color="var(--accent-purple)" />
                <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>Assigned To</span>
              </div>
              <p style={{ fontWeight: '500' }}>{request.assignee_name || 'Unassigned'}</p>
            </div>

            <div style={{ background: 'var(--bg-card)', padding: '1rem', borderRadius: '8px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
                <Calendar size={16} color="var(--accent-green)" />
                <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>Due Date</span>
              </div>
              <p style={{ fontWeight: '500' }}>{request.due_date || 'Not set'}</p>
            </div>

            <div style={{ background: 'var(--bg-card)', padding: '1rem', borderRadius: '8px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
                <Clock size={16} color="var(--accent-orange)" />
                <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>Created</span>
              </div>
              <p style={{ fontWeight: '500' }}>
                {request.created_at ? new Date(request.created_at).toLocaleDateString() : 'N/A'}
              </p>
            </div>
          </div>

          {/* Team Info */}
          {request.team_name && (
            <div style={{ background: 'var(--bg-card)', padding: '1rem', borderRadius: '8px' }}>
              <label style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '0.5rem' }}>
                Maintenance Team
              </label>
              <p style={{ fontWeight: '500' }}>{request.team_name}</p>
            </div>
          )}

          {/* Duration if completed */}
          {request.duration_hours && (
            <div style={{ background: 'var(--bg-card)', padding: '1rem', borderRadius: '8px' }}>
              <label style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '0.5rem' }}>
                Duration
              </label>
              <p style={{ fontWeight: '500' }}>{request.duration_hours} hours</p>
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

export default RequestDetailModal;
