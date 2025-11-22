import { act, renderHook, waitFor } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { beforeEach, describe, expect, it } from 'vitest';
import { server } from '../../mocks/server';
import { useDashboardStore } from '../dashboardStore';

describe('dashboardStore', () => {
  const API_BASE = 'http://localhost:8080/api';

  beforeEach(() => {
    useDashboardStore.setState({
      metrics: null,
      boardMetrics: new Map(),
      isLoading: false,
      error: null,
    });
    server.resetHandlers();
  });

  it('should have initial state', () => {
    const { result } = renderHook(() => useDashboardStore());
    
    expect(result.current.metrics).toBeNull();
    expect(result.current.boardMetrics.size).toBe(0);
    expect(result.current.isLoading).toBe(false);
  });

  it('should fetch dashboard metrics successfully', async () => {
    const mockMetrics = {
      totalPRs: 20,
      totalBoards: 3,
      overallStatusCounts: [{ status: 'TODO', count: 5 }],
      boardMetrics: [],
    };

    server.use(
      http.get(`${API_BASE}/dashboard/metrics`, () => {
        return HttpResponse.json(mockMetrics);
      })
    );

    const { result } = renderHook(() => useDashboardStore());

    await act(async () => {
      await result.current.fetchMetrics();
    });

    await waitFor(() => {
      expect(result.current.metrics).toEqual(mockMetrics);
      expect(result.current.isLoading).toBe(false);
    });
  });

  it('should fetch board metrics successfully', async () => {
    const mockBoardMetrics = {
      boardId: 1,
      boardName: 'Sprint 1',
      totalPRs: 10,
      statusCounts: [{ status: 'TODO', count: 3 }],
      completionPercentage: 30,
    };

    server.use(
      http.get(`${API_BASE}/dashboard/boards/1/metrics`, () => {
        return HttpResponse.json(mockBoardMetrics);
      })
    );

    const { result } = renderHook(() => useDashboardStore());

    await act(async () => {
      await result.current.fetchBoardMetrics(1);
    });

    await waitFor(() => {
      expect(result.current.boardMetrics.get(1)).toEqual(mockBoardMetrics);
      expect(result.current.isLoading).toBe(false);
    });
  });

  it('should handle fetch error', async () => {
    server.use(
      http.get(`${API_BASE}/dashboard/metrics`, () => {
        return HttpResponse.json(
          { message: 'Server error' },
          { status: 500 }
        );
      })
    );

    const { result } = renderHook(() => useDashboardStore());

    await act(async () => {
      await result.current.fetchMetrics();
    });

    await waitFor(() => {
      expect(result.current.error).toBeTruthy();
      expect(result.current.isLoading).toBe(false);
    });
  });
});
