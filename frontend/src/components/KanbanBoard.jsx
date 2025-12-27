import { useState, useCallback } from 'react';
import { DragDropContext, Droppable, Draggable } from '@hello-pangea/dnd';
import { Clock, Wrench, AlertTriangle } from 'lucide-react';

const STAGES = [
  { id: 'New', label: 'New', color: '#3b82f6' },
  { id: 'In Progress', label: 'In Progress', color: '#f59e0b' },
  { id: 'Repaired', label: 'Repaired', color: '#10b981' },
  { id: 'Scrap', label: 'Scrap', color: '#ef4444' },
];

const KanbanBoard = ({ data, onStageChange, onCardClick }) => {
  const handleDragEnd = useCallback((result) => {
    if (!result.destination) return;

    const { draggableId, source, destination } = result;

    if (source.droppableId !== destination.droppableId) {
      onStageChange(draggableId, destination.droppableId);
    }
  }, [onStageChange]);

  const getInitials = (name) => {
    if (!name) return '?';
    return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return '';
    return new Date(dateStr).toLocaleDateString('en-US', { 
      month: 'short', 
      day: 'numeric' 
    });
  };

  return (
    <DragDropContext onDragEnd={handleDragEnd}>
      <div className="kanban-board">
        {STAGES.map((stage) => (
          <Droppable key={stage.id} droppableId={stage.id}>
            {(provided, snapshot) => (
              <div 
                className={`kanban-column column-${stage.id.toLowerCase().replace(' ', '-')}`}
                style={{
                  background: snapshot.isDraggingOver 
                    ? 'rgba(59, 130, 246, 0.1)' 
                    : undefined
                }}
              >
                <div className="kanban-column-header">
                  <span className="kanban-column-title">
                    {stage.label}
                  </span>
                  <span className="kanban-count">
                    {(data[stage.id] || []).length}
                  </span>
                </div>
                <div
                  className="kanban-cards"
                  ref={provided.innerRef}
                  {...provided.droppableProps}
                >
                  {(data[stage.id] || []).map((card, index) => (
                    <Draggable 
                      key={card.id.toString()} 
                      draggableId={card.id.toString()} 
                      index={index}
                    >
                      {(provided, snapshot) => (
                        <div
                          ref={provided.innerRef}
                          {...provided.draggableProps}
                          {...provided.dragHandleProps}
                          className={`kanban-card ${card.is_overdue ? 'overdue' : ''} ${snapshot.isDragging ? 'dragging' : ''}`}
                          onClick={() => onCardClick && onCardClick(card)}
                        >
                          <div className="kanban-card-title">{card.subject}</div>
                          <div className="kanban-card-info">
                            <Wrench size={14} />
                            <span>{card.equipment_name || 'No Equipment'}</span>
                          </div>
                          {card.scheduled_date && (
                            <div className="kanban-card-info">
                              <Clock size={14} />
                              <span>{formatDate(card.scheduled_date)}</span>
                            </div>
                          )}
                          {card.is_overdue && (
                            <div className="overdue-badge">
                              <AlertTriangle size={12} />
                              Overdue
                            </div>
                          )}
                          <div className="kanban-card-footer">
                            <div className="kanban-card-assignee">
                              {card.assignee_name && (
                                <>
                                  <div className="avatar">
                                    {getInitials(card.assignee_name)}
                                  </div>
                                  <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                                    {card.assignee_name}
                                  </span>
                                </>
                              )}
                            </div>
                            <span className={`priority-badge priority-${(card.priority || 'medium').toLowerCase()}`}>
                              {card.priority || 'Medium'}
                            </span>
                          </div>
                        </div>
                      )}
                    </Draggable>
                  ))}
                  {provided.placeholder}
                  {(data[stage.id] || []).length === 0 && (
                    <div className="empty-state" style={{ padding: '2rem 1rem' }}>
                      <p style={{ fontSize: '0.875rem' }}>No requests</p>
                    </div>
                  )}
                </div>
              </div>
            )}
          </Droppable>
        ))}
      </div>
    </DragDropContext>
  );
};

export default KanbanBoard;
