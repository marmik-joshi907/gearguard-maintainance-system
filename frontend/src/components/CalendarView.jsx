import { useState, useEffect } from 'react';
import { Calendar, momentLocalizer } from 'react-big-calendar';
import moment from 'moment';
import 'react-big-calendar/lib/css/react-big-calendar.css';

const localizer = momentLocalizer(moment);

const CalendarView = ({ events, onSelectEvent, onSelectSlot, currentDate }) => {
  const [calendarEvents, setCalendarEvents] = useState([]);

  useEffect(() => {
    // Transform events for calendar - filter out events without valid dates
    const transformed = events
      .filter(event => event.scheduled_date || event.due_date)
      .map(event => {
        const eventDate = event.scheduled_date || event.due_date;
        return {
          id: event.id,
          title: event.subject || event.title || 'Maintenance Request',
          start: new Date(eventDate),
          end: new Date(eventDate),
          allDay: true,
          resource: event,
          type: event.request_type,
          stage: event.stage,
          isOverdue: event.is_overdue,
        };
      })
      .filter(event => !isNaN(event.start.getTime())); // Filter out invalid dates
    
    setCalendarEvents(transformed);
  }, [events]);

  const eventStyleGetter = (event) => {
    let backgroundColor = '#3b82f6';
    let borderColor = '#2563eb';

    // Color by stage
    switch (event.stage) {
      case 'New':
        backgroundColor = '#3b82f6';
        borderColor = '#2563eb';
        break;
      case 'In Progress':
        backgroundColor = '#f59e0b';
        borderColor = '#d97706';
        break;
      case 'Repaired':
        backgroundColor = '#10b981';
        borderColor = '#059669';
        break;
      case 'Scrap':
        backgroundColor = '#ef4444';
        borderColor = '#dc2626';
        break;
    }

    // Override if overdue
    if (event.isOverdue) {
      backgroundColor = '#ef4444';
      borderColor = '#dc2626';
    }

    return {
      style: {
        backgroundColor,
        borderColor,
        borderRadius: '6px',
        border: `2px solid ${borderColor}`,
        color: 'white',
        fontSize: '0.75rem',
        fontWeight: '600',
        padding: '2px 6px',
      },
    };
  };

  const handleSelectSlot = (slotInfo) => {
    if (onSelectSlot) {
      onSelectSlot(slotInfo.start);
    }
  };

  return (
    <div className="calendar-container" style={{ height: '700px' }}>
      <Calendar
        localizer={localizer}
        events={calendarEvents}
        startAccessor="start"
        endAccessor="end"
        style={{ height: '100%' }}
        eventPropGetter={eventStyleGetter}
        onSelectEvent={(event) => onSelectEvent && onSelectEvent(event.resource)}
        onSelectSlot={handleSelectSlot}
        selectable
        views={['month', 'week', 'day']}
        defaultView="month"
        date={currentDate}
        onNavigate={() => {}}
        popup
        tooltipAccessor={(event) => `${event.title} - ${event.stage}`}
      />
    </div>
  );
};

export default CalendarView;
