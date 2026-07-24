import { memo, useCallback } from 'react';
import { useAppDispatch, useAppSelector } from '../../app/hooks';
import { selectComposer, togglePlatform } from '../../features/posts/postsSlice';
import { ALL_PLATFORMS } from '../../utils/platformRules';

function PlatformSelector() {
  const dispatch = useAppDispatch();
  const { platforms: selected } = useAppSelector(selectComposer);

  const handleToggle = useCallback((key) => dispatch(togglePlatform(key)), [dispatch]);

  return (
    <div className="flex flex-wrap gap-2">
      {ALL_PLATFORMS.map(({ key, label, icon: Icon, colorClass }) => {
        const isActive = selected.includes(key);
        return (
          <button
            key={key}
            type="button"
            onClick={() => handleToggle(key)}
            aria-pressed={isActive}
            className={`flex items-center gap-2 rounded-full border px-3 py-1.5 text-sm font-medium transition-colors
              ${
                isActive
                  ? 'border-transparent bg-gray-900 text-white'
                  : 'border-gray-300 bg-white text-gray-600 hover:border-gray-400'
              }`}
          >
            <Icon className={isActive ? 'text-white' : colorClass} size={16} />
            {label}
          </button>
        );
      })}
    </div>
  );
}

export default memo(PlatformSelector);
