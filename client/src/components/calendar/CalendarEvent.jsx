import { memo } from 'react';
import { PLATFORM_RULES } from '../../utils/platformRules';

/**
 * react-big-calendar renders this inside each event's box. Kept small and
 * dependency-free (no Redux reads) since it can render dozens of times per
 * month view — memoized so re-renders only happen if the event object
 * itself changes.
 */
function CalendarEvent({ event }) {
  const platforms = event.resource?.platforms || [];

  return (
    <div className="flex items-center gap-1 overflow-hidden text-xs">
      <span className="flex items-center gap-0.5 shrink-0">
        {platforms.slice(0, 3).map((key) => {
          const rule = PLATFORM_RULES[key];
          if (!rule) return null;
          const Icon = rule.icon;
          return <Icon key={key} size={11} />;
        })}
      </span>
      <span className="truncate">{event.title}</span>
    </div>
  );
}

export default memo(CalendarEvent);
