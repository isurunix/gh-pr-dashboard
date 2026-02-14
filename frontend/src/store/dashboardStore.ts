import { create } from 'zustand';
import { apiService } from '../services/apiService';
import type { BoardMetrics, DashboardMetrics } from '../types';

interface DashboardState {
  metrics: DashboardMetrics | null;
  boardMetrics: Map<number, BoardMetrics>;
  isLoading: boolean;
  error: string | null;

  // Actions
  fetchMetrics: () => Promise<void>;
  fetchBoardMetrics: (boardId: number) => Promise<void>;
  clearError: () => void;
}

export const useDashboardStore = create<DashboardState>((set) => ({
  metrics: null,
  boardMetrics: new Map(),
  isLoading: false,
  error: null,

  fetchMetrics: async () => {
    set({ isLoading: true, error: null });
    try {
      const metrics = await apiService.getDashboardMetrics();
      set({ metrics, isLoading: false });
    } catch (error) {
      set({
        error: error instanceof Error ? error.message : 'Failed to fetch dashboard metrics',
        isLoading: false,
      });
    }
  },

  fetchBoardMetrics: async (boardId: number) => {
    set({ isLoading: true, error: null });
    try {
      const metrics = await apiService.getBoardMetrics(boardId);
      set((state) => {
        const newBoardMetrics = new Map(state.boardMetrics);
        newBoardMetrics.set(boardId, metrics);
        return { boardMetrics: newBoardMetrics, isLoading: false };
      });
    } catch (error) {
      set({
        error: error instanceof Error ? error.message : 'Failed to fetch board metrics',
        isLoading: false,
      });
    }
  },

  clearError: () => {
    set({ error: null });
  },
}));
