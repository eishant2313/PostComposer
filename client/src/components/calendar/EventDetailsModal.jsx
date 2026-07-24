import { memo, useCallback, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { format } from 'date-fns';
import toast from 'react-hot-toast';
import { LuPencil, LuUndo2, LuTrash2, LuX } from 'react-icons/lu';
import { useAppDispatch, useAppSelector } from '../../app/hooks';
import { selectUserRole } from '../../features/auth/authSlice';
import { ROLES } from '../../utils/constants';
import { PLATFORM_RULES } from '../../utils/platformRules';
import {
  unschedulePost,
  deleteScheduledPost,
  selectSchedulingActioningIds,
} from '../../features/scheduling/schedulingSlice';
import Button from '../ui/Button';
import ConfirmDialog from '../common/ConfirmDialog';

function EventDetailsModal({ event, onClose }) {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const role = useAppSelector(selectUserRole);
  const actioningIds = useAppSelector(selectSchedulingActioningIds);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const canEdit = role === ROLES.ADMIN || role === ROLES.EDITOR;
  const post = event.resource;
  const isActioning = actioningIds.includes(post._id);

  const handleUnschedule = useCallback(async () => {
    const result = await dispatch(unschedulePost(post._id));
    if (unschedulePost.fulfilled.match(result)) {
      toast.success('Moved back to drafts');
      onClose();
    } else {
      toast.error(result.payload?.message || 'Failed to move to drafts');
    }
  }, [dispatch, post._id, onClose]);

  const handleDelete = useCallback(async () => {
    const result = await dispatch(deleteScheduledPost(post._id));
    setConfirmDelete(false);
    if (deleteScheduledPost.fulfilled.match(result)) {
      toast.success('Post deleted');
      onClose();
    } else {
      toast.error(result.payload?.message || 'Failed to delete post');
    }
  }, [dispatch, post._id, onClose]);

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center px-4">
      <div className="fixed inset-0 bg-black/40" onClick={onClose} aria-hidden="true" />
      <div className="relative z-10 w-full max-w-md bg-white rounded-xl shadow-xl border border-gray-100 p-6">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-1.5">
            {post.platforms.map((key) => {
              const rule = PLATFORM_RULES[key];
              if (!rule) return null;
              const Icon = rule.icon;
              return <Icon key={key} className={rule.colorClass} size={16} />;
            })}
          </div>
          <button onClick={onClose} aria-label="Close" className="text-gray-400 hover:text-gray-600">
            <LuX size={18} />
          </button>
        </div>

        <h3 className="mt-3 font-semibold text-gray-900">{post.title || 'Untitled post'}</h3>
        <p className="mt-1 text-sm text-gray-500 line-clamp-4">{post.content}</p>
        <p className="mt-3 text-xs text-gray-400">
          Scheduled for {format(new Date(post.scheduledAt), "PPP 'at' p")}
        </p>

        {canEdit && (
          <div className="mt-6 flex flex-wrap gap-2">
            <Button variant="secondary" onClick={() => navigate(`/composer/${post._id}`)}>
              <LuPencil size={14} className="mr-1.5" />
              Edit
            </Button>
            <Button variant="ghost" onClick={handleUnschedule} isLoading={isActioning}>
              <LuUndo2 size={14} className="mr-1.5" />
              Move to drafts
            </Button>
            <Button
              variant="ghost"
              className="ml-auto text-red-500 hover:bg-red-50"
              onClick={() => setConfirmDelete(true)}
            >
              <LuTrash2 size={14} />
            </Button>
          </div>
        )}
      </div>

      <ConfirmDialog
        isOpen={confirmDelete}
        title="Delete this scheduled post?"
        message={`"${post.title || 'Untitled post'}" will be permanently deleted. This can't be undone.`}
        confirmLabel="Delete"
        isLoading={isActioning}
        onConfirm={handleDelete}
        onCancel={() => setConfirmDelete(false)}
      />
    </div>
  );
}

export default memo(EventDetailsModal);
