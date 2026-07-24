import { useCallback, useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useAppDispatch, useAppSelector } from '../app/hooks';
import {
  selectComposer,
  selectSaveStatus,
  selectComposerValidation,
  setTitle,
  setContent,
  resetComposer,
  savePost,
  fetchPostById,
} from '../features/posts/postsSlice';
import PlatformSelector from '../components/composer/PlatformSelector';
import CharacterCounters from '../components/composer/CharacterCounters';
import MediaUrlInput from '../components/composer/MediaUrlInput';
import ScheduleControl from '../components/composer/ScheduleControl';
import Input from '../components/ui/Input';
import Button from '../components/ui/Button';
import { POST_STATUSES } from '../utils/platformRules';

function ComposerPage() {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const { id } = useParams(); // present when editing an existing post

  const composer = useAppSelector(selectComposer);
  const saveStatus = useAppSelector(selectSaveStatus);
  const { valid, errors } = useAppSelector(selectComposerValidation);
  const [mode, setMode] = useState(POST_STATUSES.DRAFT);
  const isSaving = saveStatus === 'loading';

  // Load an existing post when editing, otherwise start from a blank slate.
  useEffect(() => {
    if (id) {
      dispatch(fetchPostById(id));
    } else {
      dispatch(resetComposer());
    }
    // Only re-run when the :id param itself changes (navigating between posts).
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  useEffect(() => {
    if (composer.status) setMode(composer.status === 'published' ? POST_STATUSES.DRAFT : composer.status);
  }, [composer.status]);

  const handleSave = useCallback(async () => {
    if (!valid) {
      toast.error(Object.values(errors)[0]);
      return;
    }
    if (mode === POST_STATUSES.SCHEDULED && !composer.scheduledAt) {
      toast.error('Pick a date and time to schedule this post');
      return;
    }

    const result = await dispatch(savePost({ status: mode }));
    if (savePost.fulfilled.match(result)) {
      toast.success(mode === POST_STATUSES.SCHEDULED ? 'Post scheduled!' : 'Draft saved');
      if (!id) navigate(`/composer/${result.payload._id}`, { replace: true });
    } else {
      toast.error(result.payload || 'Failed to save post');
    }
  }, [dispatch, mode, valid, errors, composer.scheduledAt, id, navigate]);

  return (
    <div className="max-w-3xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-bold text-gray-900">
          {id ? 'Edit post' : 'New post'}
        </h2>
      </div>

      <div className="bg-white rounded-xl border border-gray-100 shadow-card p-6 space-y-6">
        <div>
          <label className="text-sm font-medium text-gray-700 mb-2 block">Platforms</label>
          <PlatformSelector />
        </div>

        <Input
          id="post-title"
          label="Internal title (optional)"
          placeholder="e.g. Q3 product launch teaser"
          value={composer.title}
          onChange={(e) => dispatch(setTitle(e.target.value))}
        />

        <div>
          <label htmlFor="post-content" className="text-sm font-medium text-gray-700 mb-2 block">
            Content
          </label>
          <textarea
            id="post-content"
            rows={8}
            value={composer.content}
            onChange={(e) => dispatch(setContent(e.target.value))}
            placeholder="Write your post once — we'll check it against every platform you selected."
            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm shadow-sm outline-none
              focus:ring-2 focus:ring-brand-500 focus:border-brand-500 resize-y"
          />
          <div className="mt-2">
            <CharacterCounters />
          </div>
        </div>

        <div>
          <label className="text-sm font-medium text-gray-700 mb-2 block">Media</label>
          <MediaUrlInput />
        </div>

        <div className="border-t border-gray-100 pt-6">
          <label className="text-sm font-medium text-gray-700 mb-2 block">Publishing</label>
          <ScheduleControl mode={mode} onModeChange={setMode} />
        </div>

        {!valid && errors._general && (
          <p className="text-sm text-red-600">{errors._general}</p>
        )}

        <div className="flex justify-end gap-2 pt-2">
          <Button
            variant="secondary"
            onClick={() => {
              dispatch(resetComposer());
              navigate('/drafts');
            }}
          >
            Cancel
          </Button>
          <Button onClick={handleSave} isLoading={isSaving}>
            {mode === POST_STATUSES.SCHEDULED ? 'Schedule post' : 'Save draft'}
          </Button>
        </div>
      </div>
    </div>
  );
}

export default ComposerPage;
