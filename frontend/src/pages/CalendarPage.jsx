import { useState, useEffect } from 'react';
import { Plus, ChevronLeft, ChevronRight } from 'lucide-react';
import CalendarView from '../components/CalendarView';
import RequestForm from '../components/RequestForm';
import { requestApi } from '../services/api';

const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'
];

const CalendarPage = () => {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [selectedRequest, setSelectedRequest] = useState(null);
  const [defaultDate, setDefaultDate] = useState(null);
  
  // Date navigation state
  const [currentDate, setCurrentDate] = useState(new Date());
  const currentMonth = currentDate.getMonth();
  const currentYear = currentDate.getFullYear();

  useEffect(() => {
    loadCalendarData();
  }, [currentMonth, currentYear]);

  const loadCalendarData = async () => {
    setLoading(true);
    try {
      const response = await requestApi.getCalendar();
      setEvents(response.data);
    } catch (error) {
      console.error('Failed to load calendar data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleMonthChange = (e) => {
    const newMonth = parseInt(e.target.value);
    setCurrentDate(new Date(currentYear, newMonth, 1));
  };

  const handleYearChange = (e) => {
    const newYear = parseInt(e.target.value);
    setCurrentDate(new Date(newYear, currentMonth, 1));
  };

  const goToPrevMonth = () => {
    setCurrentDate(new Date(currentYear, currentMonth - 1, 1));
  };

  const goToNextMonth = () => {
    setCurrentDate(new Date(currentYear, currentMonth + 1, 1));
  };

  const goToToday = () => {
    setCurrentDate(new Date());
  };

  // Generate years (5 years back, 5 years forward)
  const years = [];
  for (let y = currentYear - 5; y <= currentYear + 5; y++) {
    years.push(y);
  }

  const handleSelectEvent = (event) => {
    setSelectedRequest(event);
    setShowForm(true);
  };

  const handleSelectSlot = (date) => {
    // Set default date for new preventive maintenance
    setDefaultDate(date.toISOString().split('T')[0]);
    setSelectedRequest(null);
    setShowForm(true);
  };

  const handleCreateRequest = async (data) => {
    // Ensure scheduled_date is set from calendar click
    const requestData = {
      ...data,
      scheduled_date: data.scheduled_date || defaultDate,
      request_type: 'Preventive', // Default to preventive for calendar
    };

    try {
      if (selectedRequest) {
        await requestApi.update(selectedRequest.id, requestData);
      } else {
        await requestApi.create(requestData);
      }
      await loadCalendarData();
      setShowForm(false);
      setSelectedRequest(null);
      setDefaultDate(null);
    } catch (error) {
      console.error('Failed to save request:', error);
      throw error;
    }
  };

  const handleCloseForm = () => {
    setShowForm(false);
    setSelectedRequest(null);
    setDefaultDate(null);
  };

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Maintenance Calendar</h1>
        <button className="btn btn-primary" onClick={() => setShowForm(true)}>
          <Plus size={18} />
          Schedule Maintenance
        </button>
      </div>

      {/* Date Navigation */}
      <div className="card" style={{ marginBottom: '1rem', padding: '1rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', flexWrap: 'wrap' }}>
          {/* Previous/Next Buttons */}
          <button className="btn btn-secondary btn-sm" onClick={goToPrevMonth}>
            <ChevronLeft size={18} />
          </button>
          
          {/* Month Dropdown */}
          <select 
            className="form-select" 
            style={{ width: 'auto', minWidth: '140px' }}
            value={currentMonth}
            onChange={handleMonthChange}
          >
            {MONTHS.map((month, index) => (
              <option key={month} value={index}>{month}</option>
            ))}
          </select>
          
          {/* Year Dropdown */}
          <select 
            className="form-select" 
            style={{ width: 'auto', minWidth: '100px' }}
            value={currentYear}
            onChange={handleYearChange}
          >
            {years.map(year => (
              <option key={year} value={year}>{year}</option>
            ))}
          </select>
          
          <button className="btn btn-secondary btn-sm" onClick={goToNextMonth}>
            <ChevronRight size={18} />
          </button>
          
          <button className="btn btn-secondary btn-sm" onClick={goToToday}>
            Today
          </button>
        </div>
      </div>

      <div style={{ marginBottom: '1rem' }}>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>
          Click on a date to schedule preventive maintenance. Click on an event to view details.
        </p>
      </div>

      {loading ? (
        <div className="loading">
          <div className="spinner"></div>
        </div>
      ) : (
        <CalendarView 
          events={events}
          onSelectEvent={handleSelectEvent}
          onSelectSlot={handleSelectSlot}
          currentDate={currentDate}
        />
      )}

      {showForm && (
        <RequestForm
          request={selectedRequest ? {
            ...selectedRequest,
            scheduled_date: selectedRequest.scheduled_date || defaultDate,
            request_type: 'Preventive'
          } : {
            scheduled_date: defaultDate,
            request_type: 'Preventive'
          }}
          onSubmit={handleCreateRequest}
          onClose={handleCloseForm}
        />
      )}
    </div>
  );
};

export default CalendarPage;
