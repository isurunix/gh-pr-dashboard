import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { queryKeys } from '../lib/queryClient';
import { apiService } from '../services/apiService';
import type {
    AddPRRequest,
    CreateBoardRequest,
    UpdateBoardRequest,
    UpdatePRStatusRequest,
} from '../types';

// Board queries
export function useBoards() {
  return useQuery({
    queryKey: queryKeys.boards,
    queryFn: () => apiService.getAllBoards(),
  });
}

export function useBoard(id: number) {
  return useQuery({
    queryKey: queryKeys.board(id),
    queryFn: () => apiService.getBoard(id),
    enabled: !!id,
  });
}

export function useBoardPullRequests(boardId: number, status?: string) {
  return useQuery({
    queryKey: queryKeys.boardPRs(boardId, status),
    queryFn: () => apiService.getBoardPullRequests(boardId, status),
    enabled: !!boardId,
  });
}

// Board mutations
export function useCreateBoard() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: CreateBoardRequest) => apiService.createBoard(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.boards });
    },
  });
}

export function useUpdateBoard() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: UpdateBoardRequest }) =>
      apiService.updateBoard(id, data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.boards });
      queryClient.invalidateQueries({ queryKey: queryKeys.board(variables.id) });
    },
  });
}

export function useDeleteBoard() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number) => apiService.deleteBoard(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.boards });
    },
  });
}

// Pull Request mutations
export function useAddPullRequest() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ boardId, data }: { boardId: number; data: AddPRRequest }) =>
      apiService.addPullRequestToBoard(boardId, data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ 
        queryKey: queryKeys.boardPRs(variables.boardId) 
      });
    },
  });
}

export function useRemovePullRequest() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      boardId,
      repository,
      prNumber,
    }: {
      boardId: number;
      repository: string;
      prNumber: number;
    }) => apiService.removePullRequestFromBoard(boardId, repository, prNumber),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ 
        queryKey: queryKeys.boardPRs(variables.boardId) 
      });
    },
  });
}

export function useUpdatePullRequestStatus() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      boardId,
      repository,
      prNumber,
      data,
    }: {
      boardId: number;
      repository: string;
      prNumber: number;
      data: UpdatePRStatusRequest;
    }) => apiService.updatePullRequestStatus(boardId, repository, prNumber, data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ 
        queryKey: queryKeys.boardPRs(variables.boardId) 
      });
    },
  });
}
