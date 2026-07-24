import { memo, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { LuX } from 'react-icons/lu';
import { useAppDispatch, useAppSelector } from '../../app/hooks';
import { inviteUser, selectInviteStatus, resetInviteStatus } from '../../features/users/usersSlice';
import { ALL_ROLES, ROLE_LABELS, ROLES } from '../../utils/constants';
import Input from '../ui/Input';
import Button from '../ui/Button';

function InviteUserModal({ onClose }) {
  const dispatch = useAppDispatch();
  const inviteStatus = useAppSelector(selectInviteStatus);
  const isLoading = inviteStatus === 'loading';

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    defaultValues: { name: '', email: '', password: '', role: ROLES.EDITOR },
  });

  useEffect(() => () => dispatch(resetInviteStatus()), [dispatch]);

  const onSubmit = async (values) => {
    const result = await dispatch(inviteUser(values));
    if (inviteUser.fulfilled.match(result)) {
      toast.success(`${values.name} added as ${ROLE_LABELS[values.role]}`);
      onClose();
    } else {
      toast.error(result.payload || 'Failed to create user');
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center px-4">
      <div className="fixed inset-0 bg-black/40" onClick={onClose} aria-hidden="true" />
      <div className="relative z-10 w-full max-w-md bg-white rounded-xl shadow-xl border border-gray-100 p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-base font-semibold text-gray-900">Add a teammate</h3>
          <button onClick={onClose} aria-label="Close" className="text-gray-400 hover:text-gray-600">
            <LuX size={18} />
          </button>
        </div>

        <p className="text-xs text-gray-400 mb-4">
          There's no email/invite service wired up in this build — set an
          initial password here and share it with them directly.
        </p>

        <form onSubmit={handleSubmit(onSubmit)} noValidate className="flex flex-col gap-4">
          <Input
            id="invite-name"
            label="Full name"
            error={errors.name?.message}
            {...register('name', { required: 'Name is required' })}
          />
          <Input
            id="invite-email"
            type="email"
            label="Email"
            error={errors.email?.message}
            {...register('email', {
              required: 'Email is required',
              pattern: { value: /^\S+@\S+\.\S+$/, message: 'Enter a valid email address' },
            })}
          />
          <Input
            id="invite-password"
            type="password"
            label="Initial password"
            error={errors.password?.message}
            {...register('password', {
              required: 'Password is required',
              minLength: { value: 8, message: 'Password must be at least 8 characters' },
            })}
          />
          <div>
            <label htmlFor="invite-role" className="text-sm font-medium text-gray-700 mb-1 block">
              Role
            </label>
            <select
              id="invite-role"
              {...register('role')}
              className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm shadow-sm outline-none
                focus:ring-2 focus:ring-brand-500 focus:border-brand-500"
            >
              {ALL_ROLES.map((role) => (
                <option key={role} value={role}>
                  {ROLE_LABELS[role]}
                </option>
              ))}
            </select>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="secondary" onClick={onClose} disabled={isLoading}>
              Cancel
            </Button>
            <Button type="submit" isLoading={isLoading}>
              Add user
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default memo(InviteUserModal);
