import { memo, useCallback, useState } from 'react';
import { LuPlus, LuX, LuImage } from 'react-icons/lu';
import { useAppDispatch, useAppSelector } from '../../app/hooks';
import { selectComposer, addMediaUrl, removeMediaUrl } from '../../features/posts/postsSlice';
import Input from '../ui/Input';
import Button from '../ui/Button';

/**
 * Simple URL-based media attachment (no file upload pipeline in this
 * build — that would need object storage/CDN integration). Paste an
 * already-hosted image/video URL and it's attached to the post.
 */
function MediaUrlInput() {
  const dispatch = useAppDispatch();
  const { mediaUrls } = useAppSelector(selectComposer);
  const [draftUrl, setDraftUrl] = useState('');

  const handleAdd = useCallback(() => {
    const trimmed = draftUrl.trim();
    if (!trimmed) return;
    dispatch(addMediaUrl(trimmed));
    setDraftUrl('');
  }, [draftUrl, dispatch]);

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleAdd();
    }
  };

  return (
    <div>
      <div className="flex gap-2">
        <Input
          id="mediaUrl"
          placeholder="https://... (image or video URL)"
          value={draftUrl}
          onChange={(e) => setDraftUrl(e.target.value)}
          onKeyDown={handleKeyDown}
          className="flex-1"
        />
        <Button type="button" variant="secondary" onClick={handleAdd}>
          <LuPlus size={16} />
        </Button>
      </div>

      {mediaUrls.length > 0 && (
        <ul className="mt-3 space-y-2">
          {mediaUrls.map((url) => (
            <li
              key={url}
              className="flex items-center gap-2 text-sm bg-gray-50 border border-gray-200 rounded-md px-3 py-2"
            >
              <LuImage size={14} className="text-gray-400 shrink-0" />
              <span className="truncate flex-1 text-gray-600">{url}</span>
              <button
                type="button"
                onClick={() => dispatch(removeMediaUrl(url))}
                aria-label="Remove media"
                className="text-gray-400 hover:text-red-500"
              >
                <LuX size={14} />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default memo(MediaUrlInput);
