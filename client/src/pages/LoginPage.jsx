import { useCallback, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import AuthLayout from '../components/common/AuthLayout';
import Input from '../components/ui/Input';
import Button from '../components/ui/Button';
import { useAppDispatch, useAppSelector } from '../app/hooks';
import {
  loginUser,
  selectAuthStatus,
  selectIsAuthenticated,
  clearAuthError,
} from '../features/auth/authSlice';

function LoginPage() {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const status = useAppSelector(selectAuthStatus);
  const isAuthenticated = useAppSelector(selectIsAuthenticated);
  const isLoading = status === 'loading';

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({ defaultValues: { email: '', password: '' } });

  // Where to send the user after a successful login — either back to the
  // page they were trying to reach, or the dashboard by default.
  const redirectTo = location.state?.from?.pathname || '/dashboard';

  useEffect(() => {
    if (isAuthenticated) navigate(redirectTo, { replace: true });
  }, [isAuthenticated, navigate, redirectTo]);

  useEffect(() => () => dispatch(clearAuthError()), [dispatch]);

  const onSubmit = useCallback(
    async (formValues) => {
      const result = await dispatch(loginUser(formValues));
      if (loginUser.fulfilled.match(result)) {
        toast.success(`Welcome back, ${result.payload.user.name.split(' ')[0]}!`);
      } else {
        toast.error(result.payload || 'Login failed');
      }
    },
    [dispatch]
  );

  return (
    <AuthLayout title="Sign in" subtitle="Welcome back — enter your details to continue.">
      <form onSubmit={handleSubmit(onSubmit)} noValidate className="flex flex-col gap-4">
        <Input
          id="email"
          type="email"
          label="Email"
          placeholder="you@company.com"
          error={errors.email?.message}
          {...register('email', {
            required: 'Email is required',
            pattern: { value: /^\S+@\S+\.\S+$/, message: 'Enter a valid email address' },
          })}
        />
        <Input
          id="password"
          type="password"
          label="Password"
          placeholder="••••••••"
          error={errors.password?.message}
          {...register('password', { required: 'Password is required' })}
        />
        <Button type="submit" isLoading={isLoading} className="w-full mt-2">
          Sign in
        </Button>
      </form>

      <div className="mt-6 pt-4 border-t border-gray-200">
        <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider text-center mb-3">
          Instant Web Demo Access
        </p>
        <div className="grid grid-cols-2 gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => onSubmit({ email: 'admin@postcomposer.dev', password: 'password123' })}
          >
            Demo Admin
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => onSubmit({ email: 'editor@postcomposer.dev', password: 'password123' })}
          >
            Demo Editor
          </Button>
        </div>
      </div>

      <p className="mt-6 text-center text-sm text-gray-500">
        Don&apos;t have an account?{' '}
        <Link to="/register" className="font-medium text-brand-600 hover:text-brand-700">
          Create one
        </Link>
      </p>
    </AuthLayout>
  );
}

export default LoginPage;
