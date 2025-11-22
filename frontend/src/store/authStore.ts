import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { githubService } from '../services/githubService';
import type { GitHubUser } from '../types';

interface AuthState {
  token: string | null;
  user: GitHubUser | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;

  // Actions
  setToken: (token: string) => Promise<void>;
  clearToken: () => void;
  validateToken: () => Promise<boolean>;
  fetchUser: () => Promise<void>;
  clearError: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      token: null,
      user: null,
      isAuthenticated: false,
      isLoading: false,
      error: null,

      setToken: async (token: string) => {
        set({ isLoading: true, error: null });
        try {
          githubService.setToken(token);
          const user = await githubService.getCurrentUser();
          set({
            token,
            user,
            isAuthenticated: true,
            isLoading: false,
            error: null,
          });
        } catch (error) {
          githubService.clearToken();
          set({
            token: null,
            user: null,
            isAuthenticated: false,
            isLoading: false,
            error: error instanceof Error ? error.message : 'Failed to authenticate with GitHub',
          });
          throw error;
        }
      },

      clearToken: () => {
        githubService.clearToken();
        set({
          token: null,
          user: null,
          isAuthenticated: false,
          error: null,
        });
      },

      validateToken: async () => {
        const { token } = get();
        if (!token) {
          return false;
        }

        set({ isLoading: true });
        try {
          githubService.setToken(token);
          const isValid = await githubService.validateToken();
          if (isValid) {
            await get().fetchUser();
          } else {
            get().clearToken();
          }
          set({ isLoading: false });
          return isValid;
        } catch {
          get().clearToken();
          set({ isLoading: false });
          return false;
        }
      },

      fetchUser: async () => {
        set({ isLoading: true, error: null });
        try {
          const user = await githubService.getCurrentUser();
          set({ user, isAuthenticated: true, isLoading: false });
        } catch (error) {
          set({
            error: error instanceof Error ? error.message : 'Failed to fetch user',
            isLoading: false,
          });
        }
      },

      clearError: () => {
        set({ error: null });
      },
    }),
    {
      name: 'gh-dashboard-auth',
      partialize: (state) => ({
        token: state.token,
      }),
    }
  )
);
