import { X, CheckCircle, Circle, Clock, AlertTriangle, Wrench, Trash2 } from 'lucide-react';

const STAGES = [
  { key: 'New', label: 'New Request', icon: Circle, color: '#3b82f6' },
  { key: 'In Progress', label: 'In Progress', icon: Clock, color: '#f59e0b' },
  { key: 'Repaired', label: 'Repaired', icon: CheckCircle, color: '#10b981' },
  { key: 'Scrap', label: 'Scrapped', icon: Trash2, color: '#ef4444' },
];

const RequestProgressModal = ({ request, onClose, onUpdateStage }) => {
  if (!request) return null;

  const currentStageIndex = STAGES.findIndex(s => s.key === request.stage);

  const getStageStatus = (stageIndex) => {
    if (stageIndex < currentStageIndex) return 'completed';
    if (stageIndex === currentStageIndex) return 'current';
    return 'pending';
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return null;
    return new Date(dateStr).toLocaleDateString('en-US', {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

  // Get relevant dates for timeline
  const timelineData = {
    'New': request.created_at,
    'In Progress': null, // Would come from logs
    'Repaired': request.completed_date,
    'Scrap': request.stage === 'Scrap' ? request.updated_at : null,
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={e => e.stopPropagation()} style={{ maxWidth: '700px' }}>
        <div className="modal-header">
          <h2 className="modal-title">Request Progress</h2>
          <button className="modal-close" onClick={onClose}>
            <X size={20} />
          </button>
        </div>

        {/* Request Info */}
        <div style={{ 
          background: 'var(--bg-card)', 
          padding: '1rem', 
          borderRadius: '8px',
          marginBottom: '2rem'
        }}>
          <h3 style={{ marginBottom: '0.5rem', fontSize: '1.125rem' }}>{request.subject}</h3>
          <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
            <span><Wrench size={14} style={{ marginRight: '0.25rem' }} />{request.equipment_name}</span>
            {request.due_date && (
              <span>Due: {formatDate(request.due_date)}</span>
            )}
            {request.is_overdue && (
              <span style={{ color: 'var(--accent-red)', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                <AlertTriangle size={14} /> Overdue
              </span>
            )}
          </div>
        </div>

        {/* Progress Timeline */}
        <div style={{ padding: '0 1rem' }}>
          <h4 style={{ marginBottom: '1.5rem', color: 'var(--text-secondary)', fontSize: '0.875rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
            Progress Timeline
          </h4>
          
          <div style={{ position: 'relative' }}>
            {/* Vertical Line */}
            <div style={{
              position: 'absolute',
              left: '15px',
              top: '20px',
              bottom: '20px',
              width: '2px',
              background: 'var(--bg-hover)',
              zIndex: 0
            }} />

            {/* Stage Items */}
            {STAGES.map((stage, index) => {
              const status = getStageStatus(index);
              const StageIcon = stage.icon;
              const isScrap = stage.key === 'Scrap';
              
              // Skip Scrap if current stage is Repaired
              if (isScrap && request.stage === 'Repaired') return null;
              // Skip Repaired if current stage is Scrap
              if (stage.key === 'Repaired' && request.stage === 'Scrap') return null;

              return (
                <div 
                  key={stage.key}
                  style={{
                    display: 'flex',
                    alignItems: 'flex-start',
                    gap: '1rem',
                    marginBottom: '1.5rem',
                    position: 'relative',
                    zIndex: 1
                  }}
                >
                  {/* Icon */}
                  <div style={{
                    width: '32px',
                    height: '32px',
                    borderRadius: '50%',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    background: status === 'completed' || status === 'current' 
                      ? stage.color 
                      : 'var(--bg-card)',
                    border: `2px solid ${status === 'pending' ? 'var(--bg-hover)' : stage.color}`,
                    transition: 'all 0.3s ease'
                  }}>
                    <StageIcon 
                      size={16} 
                      color={status === 'pending' ? 'var(--text-muted)' : 'white'} 
                    />
                  </div>

                  {/* Content */}
                  <div style={{ flex: 1 }}>
                    <div style={{
                      fontWeight: status === 'current' ? '600' : '500',
                      color: status === 'pending' ? 'var(--text-muted)' : 'var(--text-primary)',
                      marginBottom: '0.25rem'
                    }}>
                      {stage.label}
                      {status === 'current' && (
                        <span style={{
                          marginLeft: '0.5rem',
                          padding: '0.125rem 0.5rem',
                          background: `${stage.color}20`,
                          color: stage.color,
                          borderRadius: '4px',
                          fontSize: '0.75rem'
                        }}>
                          Current
                        </span>
                      )}
                    </div>
                    {timelineData[stage.key] && (
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                        {formatDate(timelineData[stage.key])}
                      </div>
                    )}
                  </div>

                  {/* Action Button - Only show for next stage */}
                  {status === 'pending' && index === currentStageIndex + 1 && onUpdateStage && (
                    <button
                      className="btn btn-sm btn-secondary"
                      onClick={() => onUpdateStage(stage.key)}
                      style={{ fontSize: '0.75rem' }}
                    >
                      Move to {stage.label}
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Duration Info */}
        {request.duration_hours && (
          <div style={{ 
            background: 'linear-gradient(135deg, rgba(16, 185, 129, 0.1), rgba(59, 130, 246, 0.1))',
            padding: '1rem',
            borderRadius: '8px',
            marginTop: '1.5rem',
            display: 'flex',
            alignItems: 'center',
            gap: '0.75rem'
          }}>
            <Clock size={20} color="var(--accent-green)" />
            <div>
              <div style={{ fontWeight: '600' }}>Total Duration</div>
              <div style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
                {request.duration_hours} hours
              </div>
            </div>
          </div>
        )}

        <div className="modal-footer">
          <button className="btn btn-secondary" onClick={onClose}>
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

export default RequestProgressModal;
