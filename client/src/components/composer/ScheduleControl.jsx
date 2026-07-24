import { memo, useCallback } from 'react';
import { useAppDispatch, useAppSelector } from '../../app/hooks';
import { selectComposer, setScheduledAt } from '../../features/posts/postsSlice';
import { POST_STATUSES } from '../../utils/platformRules';

/**
 * NOTE: This is a lightweight datetime picker sufficient for the Composer.
 * The full visual calendar (viewing/dragging scheduled posts across days)
 * is built in the Calendar Scheduling stage — this control just captures
 * *when* the post being composed right now should go out.
 */
function ScheduleControl({ mode, onModeChange }) {
  const dispatch = useAppDispatch();
  const { scheduledAt } = useAppSelector(selectComposer);

  const handleDateChange = useCallback(
    (e) => dispatch(setScheduledAt(e.target.value ? new Date(e.target.value).toISOString() : null)),
    [dispatch]
  );

  // Local datetime-input value needs "YYYY-MM-DDTHH:mm" with no timezone suffix.
  const localValue = scheduledAt
    ? new Date(scheduledAt).toISOString().slice(0, 16)
    : '';

  const minDatetime = new Date().toISOString().slice(0, 16);

  return (
    <div className="flex flex-col gap-2">
      <div className="flex gap-2">
        <button
          type="button"
          onClick={() => onModeChange(POST_STATUSES.DRAFT)}
          className={`btn text-sm ${
            mode === POST_STATUSES.DRAFT
              ? 'bg-gray-900 text-white'
              : 'bg-white border border-gray-300 text-gray-600'
          }`}
        >
          Save as draft
        </button>
        <button
          type="button"
          onClick={() => onModeChange(POST_STATUSES.SCHEDULED)}
          className={`btn text-sm ${
            mode === POST_STATUSES.SCHEDULED
              ? 'bg-brand-600 text-white'
              : 'bg-white border border-gray-300 text-gray-600'
          }`}
        >
          Schedule
        </button>
      </div>

      {mode === POST_STATUSES.SCHEDULED && (
        <input
          type="datetime-local"
          value={localValue}
          min={minDatetime}
          onChange={handleDateChange}
          className="rounded-lg border border-gray-300 px-3 py-2 text-sm shadow-sm outline-none
            focus:ring-2 focus:ring-brand-500 focus:border-brand-500 w-full sm:w-64"
        />
      )}
    </div>
  );
}

export default memo(ScheduleControl);
