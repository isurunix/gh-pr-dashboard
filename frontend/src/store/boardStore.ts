import { create } from 'zustand';
import { apiService } from '../services/apiService';
import type {
    AddPRRequest,
    Board,
    BoardPullRequest,
    BoardStatus,
    CreateBoardRequest,
    UpdateBoardRequest
} from '../types';

interface BoardState {
  boards: Board[];
  currentBoard: Board | null;
  boardPRs: Map<number, BoardPullRequest[]>;
  isLoading: boolean;
  error: string | null;

  // Actions
  fetchBoards: () => Promise<void>;
  fetchBoard: (id: number) => Promise<void>;
  createBoard: (data: CreateBoardRequest) => Promise<Board>;
  updateBoard: (id: number, data: UpdateBoardRequest) => Promise<Board>;
  deleteBoard: (id: number) => Promise<void>;
  
  fetchBoardPRs: (boardId: number, status?: BoardStatus) => Promise<BoardPullRequest[]>;
  addPRToBoard: (boardId: number, data: AddPRRequest) => Promise<BoardPullRequest>;
  removePRFromBoard: (boardId: number, repository: string, prNumber: number) => Promise<void>;
  updatePRStatus: (
    boardId: number,
    repository: string,
    prNumber: number,
    status: BoardStatus
  ) => Promise<BoardPullRequest>;
  updatePRStatusById: (boardId: number, prId: number, status: BoardStatus) => Promise<BoardPullRequest>;
  
  clearError: () => void;
  clearCurrentBoard: () => void;
}

export const useBoardStore = create<BoardState>((set, get) => ({
  boards: [],
  currentBoard: null,
  boardPRs: new Map(),
  isLoading: false,
  error: null,

  fetchBoards: async () => {
    set({ isLoading: true, error: null });
    try {
      const boards = await apiService.getAllBoards();
      set({ boards, isLoading: false });
    } catch (error) {
      set({
        error: error instanceof Error ? error.message : 'Failed to fetch boards',
        isLoading: false,
      });
    }
  },

  fetchBoard: async (id: number) => {
    set({ isLoading: true, error: null });
    try {
      const board = await apiService.getBoard(id);
      set({ currentBoard: board, isLoading: false });
    } catch (error) {
      set({
        error: error instanceof Error ? error.message : 'Failed to fetch board',
        isLoading: false,
      });
    }
  },

  createBoard: async (data: CreateBoardRequest) => {
    set({ isLoading: true, error: null });
    try {
      const board = await apiService.createBoard(data);
      set((state) => ({
        boards: [...state.boards, board],
        isLoading: false,
      }));
      return board;
    } catch (error) {
      set({
        error: error instanceof Error ? error.message : 'Failed to create board',
        isLoading: false,
      });
      throw error;
    }
  },

  updateBoard: async (id: number, data: UpdateBoardRequest) => {
    set({ isLoading: true, error: null });
    try {
      const board = await apiService.updateBoard(id, data);
      set((state) => ({
        boards: state.boards.map((b) => (b.id === id ? board : b)),
        currentBoard: state.currentBoard?.id === id ? board : state.currentBoard,
        isLoading: false,
      }));
      return board;
    } catch (error) {
      set({
        error: error instanceof Error ? error.message : 'Failed to update board',
        isLoading: false,
      });
      throw error;
    }
  },

  deleteBoard: async (id: number) => {
    set({ isLoading: true, error: null });
    try {
      await apiService.deleteBoard(id);
      set((state) => {
        const newBoardPRs = new Map(state.boardPRs);
        newBoardPRs.delete(id);
        return {
          boards: state.boards.filter((b) => b.id !== id),
          currentBoard: state.currentBoard?.id === id ? null : state.currentBoard,
          boardPRs: newBoardPRs,
          isLoading: false,
        };
      });
    } catch (error) {
      set({
        error: error instanceof Error ? error.message : 'Failed to delete board',
        isLoading: false,
      });
      throw error;
    }
  },

  fetchBoardPRs: async (boardId: number, status?: BoardStatus) => {
    set({ isLoading: true, error: null });
    try {
      const prs = await apiService.getBoardPullRequests(boardId, status);
      set((state) => {
        const newBoardPRs = new Map(state.boardPRs);
        newBoardPRs.set(boardId, prs);
        return { boardPRs: newBoardPRs, isLoading: false };
      });
      return prs;
    } catch (error) {
      set({
        error: error instanceof Error ? error.message : 'Failed to fetch board data',
        isLoading: false,
      });
      throw error;
    }
  },

  addPRToBoard: async (boardId: number, data: AddPRRequest) => {
    set({ isLoading: true, error: null });
    try {
      const pr = await apiService.addPullRequestToBoard(boardId, data);
      set((state) => {
        const currentPRs = state.boardPRs.get(boardId) || [];
        const newBoardPRs = new Map(state.boardPRs);
        newBoardPRs.set(boardId, [...currentPRs, pr]);
        return { boardPRs: newBoardPRs, isLoading: false };
      });
      return pr;
    } catch (error) {
      set({
        error: error instanceof Error ? error.message : 'Failed to add PR to board',
        isLoading: false,
      });
      throw error;
    }
  },

  removePRFromBoard: async (boardId: number, repository: string, prNumber: number) => {
    set({ isLoading: true, error: null });
    try {
      await apiService.removePullRequestFromBoard(boardId, repository, prNumber);
      set((state) => {
        const currentPRs = state.boardPRs.get(boardId) || [];
        const newBoardPRs = new Map(state.boardPRs);
        newBoardPRs.set(
          boardId,
          currentPRs.filter((pr) => !(pr.repository === repository && pr.prNumber === prNumber))
        );
        return { boardPRs: newBoardPRs, isLoading: false };
      });
    } catch (error) {
      set({
        error: error instanceof Error ? error.message : 'Failed to remove PR from board',
        isLoading: false,
      });
      throw error;
    }
  },

  updatePRStatus: async (
    boardId: number,
    repository: string,
    prNumber: number,
    status: BoardStatus
  ) => {
    set({ isLoading: true, error: null });
    try {
      const pr = await apiService.updatePullRequestStatus(boardId, repository, prNumber, {
        boardStatus: status,
      });
      set((state) => {
        const currentPRs = state.boardPRs.get(boardId) || [];
        const newBoardPRs = new Map(state.boardPRs);
        newBoardPRs.set(
          boardId,
          currentPRs.map((p) =>
            p.repository === repository && p.prNumber === prNumber ? pr : p
          )
        );
        return { boardPRs: newBoardPRs, isLoading: false };
      });
      return pr;
    } catch (error) {
      set({
        error: error instanceof Error ? error.message : 'Failed to update PR status',
        isLoading: false,
      });
      throw error;
    }
  },

  updatePRStatusById: async (boardId: number, prId: number, status: BoardStatus) => {
    // Find the PR by ID to get repository and prNumber
    const currentPRs = get().boardPRs.get(boardId) || [];
    const pr = currentPRs.find((p: BoardPullRequest) => p.id === prId);
    if (!pr) {
      throw new Error('PR not found');
    }
    return get().updatePRStatus(boardId, pr.repository, pr.prNumber, status);
  },

  clearError: () => {
    set({ error: null });
  },

  clearCurrentBoard: () => {
    set({ currentBoard: null });
  },
}));
