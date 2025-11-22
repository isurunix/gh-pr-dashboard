import { act, renderHook, waitFor } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { beforeEach, describe, expect, it } from 'vitest';
import { server } from '../../mocks/server';
import { useBoardStore } from '../boardStore';

describe('boardStore', () => {
  const API_BASE = 'http://localhost:8080/api';

  beforeEach(() => {
    // Reset store
    useBoardStore.setState({
      boards: [],
      currentBoard: null,
      boardPRs: new Map(),
      isLoading: false,
      error: null,
    });
    server.resetHandlers();
  });

  it('should have initial state', () => {
    const { result } = renderHook(() => useBoardStore());
    
    expect(result.current.boards).toEqual([]);
    expect(result.current.currentBoard).toBeNull();
    expect(result.current.isLoading).toBe(false);
  });

  it('should fetch boards successfully', async () => {
    const mockBoards = [
      { id: 1, name: 'Board 1', description: 'Test 1' },
      { id: 2, name: 'Board 2', description: 'Test 2' },
    ];

    server.use(
      http.get(`${API_BASE}/boards`, () => {
        return HttpResponse.json(mockBoards);
      })
    );

    const { result } = renderHook(() => useBoardStore());

    await act(async () => {
      await result.current.fetchBoards();
    });

    await waitFor(() => {
      expect(result.current.boards).toEqual(mockBoards);
      expect(result.current.isLoading).toBe(false);
    });
  });

  it('should create board successfully', async () => {
    const newBoard = { id: 3, name: 'New Board', description: 'New' };

    server.use(
      http.post(`${API_BASE}/boards`, () => {
        return HttpResponse.json(newBoard, { status: 201 });
      })
    );

    const { result } = renderHook(() => useBoardStore());

    await act(async () => {
      await result.current.createBoard({ name: 'New Board' });
    });

    await waitFor(() => {
      expect(result.current.boards).toContainEqual(newBoard);
    });
  });

  it('should handle fetch error', async () => {
    server.use(
      http.get(`${API_BASE}/boards`, () => {
        return HttpResponse.json(
          { message: 'Server error' },
          { status: 500 }
        );
      })
    );

    const { result } = renderHook(() => useBoardStore());

    await act(async () => {
      await result.current.fetchBoards();
    });

    await waitFor(() => {
      expect(result.current.error).toBeTruthy();
      expect(result.current.isLoading).toBe(false);
    });
  });
});
