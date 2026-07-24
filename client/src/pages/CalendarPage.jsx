import { useCallback, useMemo, useState } from 'react';
import { Calendar, dateFnsLocalizer } from 'react-big-calendar';
import withDragAndDrop from 'react-big-calendar/lib/addons/dragAndDrop';
import { format, parse, startOfWeek, getDay } from 'date-fns';
import { enUS } from 'date-fns/locale';
import toast from 'react-hot-toast';
import 'react-big-calendar/lib/css/react-big-calendar.css';
import 'react-big-calendar/lib/addons/dragAndDrop/styles.css';
import '../styles/calendar-overrides.css';

import { useAppDispatch, useAppSelector } from '../app/hooks';
import { selectUserRole } from '../features/auth/authSlice';
import { ROLES } from '../utils/constants';
import {
  fetchScheduledPosts,
  reschedulePost,
  selectCalendarEvents,
  selectSchedulingStatus,
} from '../features/scheduling/schedulingSlice';
import CalendarEventItem from '../components/calendar/CalendarEvent';
import EventDetailsModal from '../components/calendar/EventDetailsModal';
import Spinner from '../components/ui/Spinner';

const locales = { 'en-US': enUS };
const localizer = dateFnsLocalizer({
  format,
  parse,
  startOfWeek: () => startOfWeek(new Date(), { locale: enUS }),
  getDay,
  locales,
});

const DnDCalendar = withDragAndDrop(Calendar);

/** Normalizes react-big-calendar's onRangeChange payload (array for week/day, {start,end} for month) into {from, to} ISO strings. */
function normalizeRange(range) {
  if (Array.isArray(range)) {
    return { from: range[0].toISOString(), to: range[range.length - 1].toISOString() };
  }
  return { from: range.start.toISOString(), to: range.end.toISOString() };
}

function CalendarPage() {
  const dispatch = useAppDispatch();
  const role = useAppSelector(selectUserRole);
  const events = useAppSelector(selectCalendarEvents);
  const status = useAppSelector(selectSchedulingStatus);
  const [selectedEvent, setSelectedEvent] = useState(null);

  const canEdit = role === ROLES.ADMIN || role === ROLES.EDITOR;

  // react-big-calendar fires onRangeChange once on mount (with the initial
  // month) and again whenever the user navigates — that single callback is
  // all we need to keep the fetched range in sync with what's visible.
  const handleRangeChange = useCallback(
    (range) => {
      const { from, to } = normalizeRange(range);
      dispatch(fetchScheduledPosts({ from, to }));
    },
    [dispatch]
  );

  const handleEventDrop = useCallback(
    async ({ event, start }) => {
      if (!canEdit) return;
      const result = await dispatch(
        reschedulePost({ id: event.id, scheduledAt: start.toISOString() })
      );
      if (reschedulePost.fulfilled.match(result)) {
        toast.success('Post rescheduled');
      } else {
        toast.error(result.payload?.message || 'Failed to reschedule');
      }
    },
    [dispatch, canEdit]
  );

  const components = useMemo(() => ({ event: CalendarEventItem }), []);

  return (
    <div className="max-w-6xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-xl font-bold text-gray-900">Scheduling calendar</h2>
          <p className="mt-1 text-sm text-gray-500">
            {canEdit ? 'Drag a post to reschedule it.' : 'Viewing scheduled posts (read-only).'}
          </p>
        </div>
        {status === 'loading' && <Spinner size="md" className="text-brand-600" />}
      </div>

      <div className="bg-white rounded-xl border border-gray-100 shadow-card p-4" style={{ height: '75vh' }}>
        <DnDCalendar
          localizer={localizer}
          events={events}
          startAccessor="start"
          endAccessor="end"
          views={['month', 'week', 'day']}
          defaultView="month"
          onRangeChange={handleRangeChange}
          onSelectEvent={setSelectedEvent}
          onEventDrop={handleEventDrop}
          draggableAccessor={() => canEdit}
          resizable={false}
          components={components}
          popup
        />
      </div>

      {selectedEvent && (
        <EventDetailsModal event={selectedEvent} onClose={() => setSelectedEvent(null)} />
      )}
    </div>
  );
}

export default CalendarPage;
