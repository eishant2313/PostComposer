import { memo, useCallback, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { formatDistanceToNow } from 'date-fns';
import toast from 'react-hot-toast';
import { LuPencil, LuCopy, LuTrash2, LuEye } from 'react-icons/lu';
import { useAppDispatch, useAppSelector } from '../../app/hooks';
import { deleteDraft, duplicateDraft, selectActioningIds } from '../../features/drafts/draftsSlice';
import { selectUserRole } from '../../features/auth/authSlice';
import { ROLES } from '../../utils/constants';
import { PLATFORM_RULES } from '../../utils/platformRules';
import ConfirmDialog from '../common/ConfirmDialog';
import Button from '../ui/Button';

function DraftCard({ draft }) {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const actioningIds = useAppSelector(selectActioningIds);
  const role = useAppSelector(selectUserRole);
  const canEdit = role === ROLES.ADMIN || role === ROLES.EDITOR;
  const [confirmOpen, setConfirmOpen] = useState(false);

  const isActioning = actioningIds.includes(draft._id);

  const handleDuplicate = useCallback(async () => {
    const result = await dispatch(duplicateDraft(draft._id));
    if (duplicateDraft.fulfilled.match(result)) {
      toast.success('Draft duplicated');
    } else {
      toast.error(result.payload?.message || 'Failed to duplicate draft');
    }
  }, [dispatch, draft._id]);

  const handleDelete = useCallback(async () => {
    const result = await dispatch(deleteDraft(draft._id));
    setConfirmOpen(false);
    if (deleteDraft.fulfilled.match(result)) {
      toast.success('Draft deleted');
    } else {
      toast.error(result.payload?.message || 'Failed to delete draft');
    }
  }, [dispatch, draft._id]);

  return (
    <>
      <div className="bg-white rounded-xl border border-gray-100 shadow-card p-5 flex flex-col">
        <div className="flex items-center gap-1.5 mb-2">
          {draft.platforms.map((key) => {
            const rule = PLATFORM_RULES[key];
            if (!rule) return null;
            const Icon = rule.icon;
            return <Icon key={key} className={rule.colorClass} size={15} title={rule.label} />;
          })}
        </div>

        <h3 className="font-semibold text-gray-900 truncate">
          {draft.title || 'Untitled draft'}
        </h3>
        <p className="mt-1 text-sm text-gray-500 line-clamp-3 flex-1">
          {draft.content || <span className="italic text-gray-400">No content yet</span>}
        </p>

        <p className="mt-3 text-xs text-gray-400">
          Updated {formatDistanceToNow(new Date(draft.updatedAt), { addSuffix: true })}
        </p>

        <div className="mt-4 flex items-center gap-2 border-t border-gray-100 pt-3">
          {canEdit ? (
            <>
              <Button variant="secondary" onClick={() => navigate(`/composer/${draft._id}`)}>
                <LuPencil size={14} className="mr-1.5" />
                Edit
              </Button>
              <Button variant="ghost" onClick={handleDuplicate} isLoading={isActioning}>
                <LuCopy size={14} className="mr-1.5" />
                Duplicate
              </Button>
              <Button
                variant="ghost"
                className="ml-auto text-red-500 hover:bg-red-50"
                onClick={() => setConfirmOpen(true)}
              >
                <LuTrash2 size={14} />
              </Button>
            </>
          ) : (
            <span className="flex items-center gap-1.5 text-xs text-gray-400">
              <LuEye size={14} />
              View only
            </span>
          )}
        </div>
      </div>

      <ConfirmDialog
        isOpen={confirmOpen}
        title="Delete this draft?"
        message={`"${draft.title || 'Untitled draft'}" will be permanently deleted. This can't be undone.`}
        confirmLabel="Delete"
        isLoading={isActioning}
        onConfirm={handleDelete}
        onCancel={() => setConfirmOpen(false)}
      />
    </>
  );
}

export default memo(DraftCard);
