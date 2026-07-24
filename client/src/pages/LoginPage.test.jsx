import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { Provider } from 'react-redux';
import { MemoryRouter } from 'react-router-dom';
import LoginPage from './LoginPage';
import { setupStore } from '../app/store';

// Mock the shared axios instance so no real network call happens — this is
// the same module authSlice's thunks import, so mocking it here intercepts
// every request the slice makes during this test.
jest.mock('../utils/api', () => ({
  __esModule: true,
  default: { post: jest.fn(), get: jest.fn(), put: jest.fn(), delete: jest.fn() },
  TOKEN_STORAGE_KEY: 'postcomposer_token',
}));

jest.mock('react-hot-toast', () => ({
  __esModule: true,
  default: { success: jest.fn(), error: jest.fn() },
}));

import api from '../utils/api';
import toast from 'react-hot-toast';

function renderLoginPage(store = setupStore()) {
  render(
    <Provider store={store}>
      <MemoryRouter initialEntries={['/login']}>
        <LoginPage />
      </MemoryRouter>
    </Provider>
  );
  return store;
}

beforeEach(() => {
  jest.clearAllMocks();
  localStorage.clear();
});

describe('LoginPage', () => {
  it('renders email and password fields plus a submit button', () => {
    renderLoginPage();
    expect(screen.getByLabelText(/email/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/password/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /sign in/i })).toBeInTheDocument();
  });

  it('shows validation errors when submitted empty', async () => {
    renderLoginPage();
    fireEvent.click(screen.getByRole('button', { name: /sign in/i }));

    expect(await screen.findByText(/email is required/i)).toBeInTheDocument();
    expect(screen.getByText(/password is required/i)).toBeInTheDocument();
    expect(api.post).not.toHaveBeenCalled();
  });

  it('submits credentials, updates the store, and shows a success toast on valid login', async () => {
    api.post.mockResolvedValueOnce({
      data: {
        data: {
          user: { id: 'u1', name: 'Ada Lovelace', email: 'ada@example.com', role: 'editor' },
          token: 'jwt-123',
        },
      },
    });

    const store = renderLoginPage();

    fireEvent.change(screen.getByLabelText(/email/i), {
      target: { value: 'ada@example.com' },
    });
    fireEvent.change(screen.getByLabelText(/password/i), {
      target: { value: 'Password123!' },
    });
    fireEvent.click(screen.getByRole('button', { name: /sign in/i }));

    await waitFor(() => {
      expect(store.getState().auth.user).toEqual({
        id: 'u1',
        name: 'Ada Lovelace',
        email: 'ada@example.com',
        role: 'editor',
      });
    });

    expect(api.post).toHaveBeenCalledWith('/auth/login', {
      email: 'ada@example.com',
      password: 'Password123!',
    });
    expect(toast.success).toHaveBeenCalledWith(expect.stringContaining('Ada'));
    expect(localStorage.getItem('postcomposer_token')).toBe('jwt-123');
  });

  it('shows an error toast and does not populate the store on invalid credentials', async () => {
    api.post.mockRejectedValueOnce({ status: 401, message: 'Invalid email or password' });

    const store = renderLoginPage();

    fireEvent.change(screen.getByLabelText(/email/i), {
      target: { value: 'ada@example.com' },
    });
    fireEvent.change(screen.getByLabelText(/password/i), {
      target: { value: 'WrongPassword!' },
    });
    fireEvent.click(screen.getByRole('button', { name: /sign in/i }));

    await waitFor(() => {
      expect(toast.error).toHaveBeenCalledWith('Invalid email or password');
    });

    expect(store.getState().auth.user).toBeNull();
  });
});
