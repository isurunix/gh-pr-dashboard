import { render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { AuthGuard } from '../../components/AuthGuard';
import { useAuthStore } from '../../store/authStore';

vi.mock('../../store/authStore');

describe('AuthGuard', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should render children when authenticated', () => {
    vi.mocked(useAuthStore).mockReturnValue({
      token: 'ghp_test123',
      user: { login: 'testuser', id: 123, avatar_url: '', name: 'Test User', email: 'test@test.com' },
      isAuthenticated: true,
      isLoading: false,
      error: null,
      setToken: vi.fn(),
      clearToken: vi.fn(),
      validateToken: vi.fn(),
      fetchUser: vi.fn(),
      clearError: vi.fn(),
    });

    render(
      <MemoryRouter initialEntries={['/dashboard']}>
        <Routes>
          <Route element={<AuthGuard />}>
            <Route path="/dashboard" element={<div>Protected Content</div>} />
          </Route>
        </Routes>
      </MemoryRouter>
    );

    expect(screen.getByText('Protected Content')).toBeInTheDocument();
  });

  it('should redirect to login when not authenticated', () => {
    vi.mocked(useAuthStore).mockReturnValue({
      token: null,
      user: null,
      isAuthenticated: false,
      isLoading: false,
      error: null,
      setToken: vi.fn(),
      clearToken: vi.fn(),
      validateToken: vi.fn(),
      fetchUser: vi.fn(),
      clearError: vi.fn(),
    });

    render(
      <MemoryRouter initialEntries={['/dashboard']}>
        <Routes>
          <Route element={<AuthGuard />}>
            <Route path="/dashboard" element={<div>Protected Content</div>} />
          </Route>
          <Route path="/login" element={<div>Login Page</div>} />
        </Routes>
      </MemoryRouter>
    );

    expect(screen.queryByText('Protected Content')).not.toBeInTheDocument();
    expect(screen.getByText('Login Page')).toBeInTheDocument();
  });

  it('should show loading spinner while loading', () => {
    vi.mocked(useAuthStore).mockReturnValue({
      token: null,
      user: null,
      isAuthenticated: false,
      isLoading: true,
      error: null,
      setToken: vi.fn(),
      clearToken: vi.fn(),
      validateToken: vi.fn(),
      fetchUser: vi.fn(),
      clearError: vi.fn(),
    });

    const { container } = render(
      <MemoryRouter initialEntries={['/dashboard']}>
        <Routes>
          <Route element={<AuthGuard />}>
            <Route path="/dashboard" element={<div>Protected Content</div>} />
          </Route>
        </Routes>
      </MemoryRouter>
    );

    expect(container.querySelector('.loading')).toBeInTheDocument();
    expect(screen.queryByText('Protected Content')).not.toBeInTheDocument();
  });
});
