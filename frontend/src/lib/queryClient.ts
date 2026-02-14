import { QueryClient } from '@tanstack/react-query';

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5 * 60 * 1000, // 5 minutes
      retry: 1,
      refetchOnWindowFocus: false,
    },
    mutations: {
      retry: 0,
    },
  },
});

// Query keys
export const queryKeys = {
  boards: ['boards'] as const,
  board: (id: number) => ['boards', id] as const,
  boardPRs: (boardId: number, status?: string) => 
    ['boards', boardId, 'pull-requests', status] as const,
  dashboardMetrics: ['dashboard', 'metrics'] as const,
  boardMetrics: (boardId: number) => ['dashboard', 'boards', boardId, 'metrics'] as const,
  githubUser: ['github', 'user'] as const,
  githubPR: (owner: string, repo: string, prNumber: number) => 
    ['github', 'pr', owner, repo, prNumber] as const,
};
