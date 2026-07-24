import { memo } from 'react';
import { useAppSelector } from '../../app/hooks';
import { selectComposer } from '../../features/posts/postsSlice';
import { PLATFORM_RULES } from '../../utils/platformRules';

/**
 * One row per selected platform, showing "used / max" characters against
 * that platform's specific limit, plus a hashtag count where applicable
 * (Instagram caps hashtags separately from raw character count).
 */
function CharacterCounters() {
  const { content, platforms } = useAppSelector(selectComposer);
  const length = content.length;
  const hashtagCount = (content.match(/#\w+/g) || []).length;

  if (platforms.length === 0) {
    return (
      <p className="text-xs text-gray-400">Select a platform to see its character limit.</p>
    );
  }

  return (
    <div className="flex flex-wrap gap-3">
      {platforms.map((key) => {
        const rule = PLATFORM_RULES[key];
        if (!rule) return null;
        const Icon = rule.icon;
        const overChar = length > rule.maxChars;
        const overHashtags = rule.maxHashtags && hashtagCount > rule.maxHashtags;
        const isOver = overChar || overHashtags;

        return (
          <div
            key={key}
            className={`flex items-center gap-1.5 rounded-md px-2 py-1 text-xs font-medium
              ${isOver ? 'bg-red-50 text-red-600' : 'bg-gray-50 text-gray-600'}`}
          >
            <Icon className={isOver ? 'text-red-500' : rule.colorClass} size={13} />
            <span>
              {length.toLocaleString()}/{rule.maxChars.toLocaleString()}
            </span>
            {rule.maxHashtags && (
              <span className={overHashtags ? 'text-red-600' : 'text-gray-400'}>
                &middot; {hashtagCount}/{rule.maxHashtags} tags
              </span>
            )}
          </div>
        );
      })}
    </div>
  );
}

export default memo(CharacterCounters);
