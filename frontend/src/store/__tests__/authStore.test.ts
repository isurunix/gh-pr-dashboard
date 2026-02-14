import { act, renderHook, waitFor } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { beforeEach, describe, expect, it } from 'vitest';
import { server } from '../../mocks/server';
import { useAuthStore } from '../authStore';

describe('authStore', () => {
  const GITHUB_API = 'https://api.github.com';

  beforeEach(() => {
    // Reset store
    const { clearToken } = useAuthStore.getState();
    clearToken();
    server.resetHandlers();
  });

  it('should have initial state', () => {
    const { result } = renderHook(() => useAuthStore());
    
    expect(result.current.token).toBeNull();
    expect(result.current.user).toBeNull();
    expect(result.current.isAuthenticated).toBe(false);
    expect(result.current.isLoading).toBe(false);
  });

  it('should set token and fetch user successfully', async () => {
    const mockUser = {
      login: 'testuser',
      id: 123,
      avatar_url: 'https://avatars.githubusercontent.com/u/123',
      name: 'Test User',
      email: 'test@example.com',
    };

    server.use(
      http.get(`${GITHUB_API}/user`, () => {
        return HttpResponse.json(mockUser);
      })
    );

    const { result } = renderHook(() => useAuthStore());

    await act(async () => {
      await result.current.setToken('ghp_test_token');
    });

    await waitFor(() => {
      expect(result.current.token).toBe('ghp_test_token');
      expect(result.current.user).toEqual(mockUser);
      expect(result.current.isAuthenticated).toBe(true);
    });
  });

  it('should handle authentication error', async () => {
    server.use(
      http.get(`${GITHUB_API}/user`, () => {
        return HttpResponse.json(
          { message: 'Bad credentials' },
          { status: 401 }
        );
      })
    );

    const { result } = renderHook(() => useAuthStore());

    try {
      await act(async () => {
        await result.current.setToken('ghp_invalid_token');
      });
    } catch {
      // Expected error
    }

    expect(result.current.token).toBeNull();
    expect(result.current.isAuthenticated).toBe(false);
  });

  it('should clear token', () => {
    const { result } = renderHook(() => useAuthStore());

    act(() => {
      result.current.clearToken();
    });

    expect(result.current.token).toBeNull();
    expect(result.current.user).toBeNull();
    expect(result.current.isAuthenticated).toBe(false);
  });
});
