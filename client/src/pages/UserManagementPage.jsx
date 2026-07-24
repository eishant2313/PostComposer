import { useEffect, useState } from 'react';
import { formatDistanceToNow } from 'date-fns';
import toast from 'react-hot-toast';
import { LuSearch, LuUserPlus, LuTrash2 } from 'react-icons/lu';
import { useAppDispatch, useAppSelector } from '../app/hooks';
import { selectCurrentUser } from '../features/auth/authSlice';
import {
  fetchUsers,
  setUserSearchTerm,
  setUserPage,
  updateUserRole,
  updateUserStatus,
  deleteUser,
  selectUserItems,
  selectUsersStatus,
  selectUserSearchTerm,
  selectUsersPagination,
  selectUsersActioningIds,
} from '../features/users/usersSlice';
import RoleSelect from '../components/users/RoleSelect';
import InviteUserModal from '../components/users/InviteUserModal';
import ConfirmDialog from '../components/common/ConfirmDialog';
import Button from '../components/ui/Button';
import Spinner from '../components/ui/Spinner';

function useDebouncedDispatch(value, delay, dispatchFn) {
  const dispatch = useAppDispatch();
  useEffect(() => {
    const handle = setTimeout(() => dispatch(dispatchFn(value)), delay);
    return () => clearTimeout(handle);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value]);
}

function UserManagementPage() {
  const dispatch = useAppDispatch();
  const me = useAppSelector(selectCurrentUser);
  const users = useAppSelector(selectUserItems);
  const status = useAppSelector(selectUsersStatus);
  const searchTerm = useAppSelector(selectUserSearchTerm);
  const { page, pages, total } = useAppSelector(selectUsersPagination);
  const actioningIds = useAppSelector(selectUsersActioningIds);

  const [searchInput, setSearchInput] = useState(searchTerm);
  const [inviteOpen, setInviteOpen] = useState(false);
  const [pendingDelete, setPendingDelete] = useState(null);

  useDebouncedDispatch(searchInput, 400, setUserSearchTerm);

  useEffect(() => {
    dispatch(fetchUsers());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchTerm, page]);

  const handleRoleChange = async (id, role) => {
    const result = await dispatch(updateUserRole({ id, role }));
    if (updateUserRole.fulfilled.match(result)) {
      toast.success('Role updated');
    } else {
      toast.error(result.payload?.message || 'Failed to update role');
    }
  };

  const handleStatusToggle = async (user) => {
    const result = await dispatch(updateUserStatus({ id: user.id, isActive: !user.isActive }));
    if (updateUserStatus.fulfilled.match(result)) {
      toast.success(user.isActive ? 'User deactivated' : 'User activated');
    } else {
      toast.error(result.payload?.message || 'Failed to update status');
    }
  };

  const handleDelete = async () => {
    const result = await dispatch(deleteUser(pendingDelete.id));
    setPendingDelete(null);
    if (deleteUser.fulfilled.match(result)) {
      toast.success('User deleted');
    } else {
      toast.error(result.payload?.message || 'Failed to delete user');
    }
  };

  const isLoading = status === 'loading' && users.length === 0;

  return (
    <div className="max-w-5xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <div>
          <h2 className="text-xl font-bold text-gray-900">User management</h2>
          <p className="mt-1 text-sm text-gray-500">{total} teammate{total === 1 ? '' : 's'}</p>
        </div>
        <Button onClick={() => setInviteOpen(true)}>
          <LuUserPlus size={16} className="mr-1.5" />
          Add user
        </Button>
      </div>

      <div className="relative mb-4 max-w-sm">
        <LuSearch size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
        <input
          type="text"
          value={searchInput}
          onChange={(e) => setSearchInput(e.target.value)}
          placeholder="Search by name or email..."
          className="w-full rounded-lg border border-gray-300 pl-9 pr-3 py-2 text-sm shadow-sm outline-none
            focus:ring-2 focus:ring-brand-500 focus:border-brand-500"
        />
      </div>

      <div className="bg-white rounded-xl border border-gray-100 shadow-card overflow-hidden">
        {isLoading ? (
          <div className="flex justify-center py-16 text-brand-600">
            <Spinner size="lg" />
          </div>
        ) : (
          <table className="w-full text-sm">
            <thead className="bg-gray-50 text-left text-xs font-medium text-gray-500 uppercase tracking-wide">
              <tr>
                <th className="px-5 py-3">Name</th>
                <th className="px-5 py-3">Role</th>
                <th className="px-5 py-3">Status</th>
                <th className="px-5 py-3">Joined</th>
                <th className="px-5 py-3" />
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {users.map((user) => {
                const isSelf = user.id === me?.id;
                const isActioning = actioningIds.includes(user.id);
                return (
                  <tr key={user.id} className="hover:bg-gray-50">
                    <td className="px-5 py-3">
                      <p className="font-medium text-gray-900">
                        {user.name}
                        {isSelf && (
                          <span className="ml-2 text-xs font-normal text-gray-400">(you)</span>
                        )}
                      </p>
                      <p className="text-xs text-gray-500">{user.email}</p>
                    </td>
                    <td className="px-5 py-3">
                      <RoleSelect
                        value={user.role}
                        disabled={isSelf || isActioning}
                        onChange={(role) => handleRoleChange(user.id, role)}
                      />
                    </td>
                    <td className="px-5 py-3">
                      <button
                        type="button"
                        disabled={isSelf || isActioning}
                        onClick={() => handleStatusToggle(user)}
                        className={`px-2 py-1 rounded-full text-xs font-medium disabled:opacity-50
                          ${
                            user.isActive
                              ? 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                              : 'bg-gray-100 text-gray-500 hover:bg-gray-200'
                          }`}
                      >
                        {user.isActive ? 'Active' : 'Deactivated'}
                      </button>
                    </td>
                    <td className="px-5 py-3 text-gray-400 text-xs">
                      {formatDistanceToNow(new Date(user.createdAt), { addSuffix: true })}
                    </td>
                    <td className="px-5 py-3 text-right">
                      {!isSelf && (
                        <button
                          type="button"
                          onClick={() => setPendingDelete(user)}
                          aria-label={`Delete ${user.name}`}
                          className="text-gray-400 hover:text-red-500"
                        >
                          <LuTrash2 size={15} />
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>

      {pages > 1 && (
        <div className="flex items-center justify-center gap-3 mt-6">
          <Button variant="secondary" disabled={page <= 1} onClick={() => dispatch(setUserPage(page - 1))}>
            Previous
          </Button>
          <span className="text-sm text-gray-500">
            Page {page} of {pages}
          </span>
          <Button variant="secondary" disabled={page >= pages} onClick={() => dispatch(setUserPage(page + 1))}>
            Next
          </Button>
        </div>
      )}

      {inviteOpen && <InviteUserModal onClose={() => setInviteOpen(false)} />}

      <ConfirmDialog
        isOpen={Boolean(pendingDelete)}
        title="Delete this user?"
        message={`"${pendingDelete?.name}" will lose access immediately. This can't be undone.`}
        confirmLabel="Delete"
        onConfirm={handleDelete}
        onCancel={() => setPendingDelete(null)}
      />
    </div>
  );
}

export default UserManagementPage;
