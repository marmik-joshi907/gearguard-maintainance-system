import { useState, useEffect, useCallback } from 'react';
import { Plus, RefreshCw } from 'lucide-react';
import KanbanBoard from '../components/KanbanBoard';
import RequestForm from '../components/RequestForm';
import { requestApi } from '../services/api';

const KanbanPage = () => {
  const [kanbanData, setKanbanData] = useState({});
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [selectedRequest, setSelectedRequest] = useState(null);

  useEffect(() => {
    loadKanbanData();
  }, []);

  const loadKanbanData = async () => {
    setLoading(true);
    try {
      const response = await requestApi.getKanban();
      setKanbanData(response.data);
    } catch (error) {
      console.error('Failed to load kanban data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleStageChange = useCallback(async (requestId, newStage) => {
    try {
      await requestApi.updateStage(requestId, { stage: newStage });
      // Reload data to get updated state
      await loadKanbanData();
    } catch (error) {
      console.error('Failed to update stage:', error);
      // Reload to revert visual change
      await loadKanbanData();
    }
  }, []);

  const handleCardClick = (card) => {
    setSelectedRequest(card);
    setShowForm(true);
  };

  const handleCreateRequest = async (data) => {
    try {
      if (selectedRequest) {
        await requestApi.update(selectedRequest.id, data);
      } else {
        await requestApi.create(data);
      }
      await loadKanbanData();
      setShowForm(false);
      setSelectedRequest(null);
    } catch (error) {
      console.error('Failed to save request:', error);
      throw error;
    }
  };

  const handleCloseForm = () => {
    setShowForm(false);
    setSelectedRequest(null);
  };

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Maintenance Kanban</h1>
        <div style={{ display: 'flex', gap: '0.75rem' }}>
          <button className="btn btn-secondary" onClick={loadKanbanData} disabled={loading}>
            <RefreshCw size={18} className={loading ? 'spinning' : ''} />
            Refresh
          </button>
          <button className="btn btn-primary" onClick={() => setShowForm(true)}>
            <Plus size={18} />
            New Request
          </button>
        </div>
      </div>

      {loading ? (
        <div className="loading">
          <div className="spinner"></div>
        </div>
      ) : (
        <KanbanBoard 
          data={kanbanData} 
          onStageChange={handleStageChange}
          onCardClick={handleCardClick}
        />
      )}

      {showForm && (
        <RequestForm
          request={selectedRequest}
          onSubmit={handleCreateRequest}
          onClose={handleCloseForm}
        />
      )}

      <style>{`
        .spinning {
          animation: spin 1s linear infinite;
        }
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
};

export default KanbanPage;
