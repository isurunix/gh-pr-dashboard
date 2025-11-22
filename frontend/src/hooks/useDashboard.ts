import { useQuery } from '@tanstack/react-query';
import { queryKeys } from '../lib/queryClient';
import { apiService } from '../services/apiService';

export function useDashboardMetrics() {
  return useQuery({
    queryKey: queryKeys.dashboardMetrics,
    queryFn: () => apiService.getDashboardMetrics(),
  });
}

export function useBoardMetrics(boardId: number) {
  return useQuery({
    queryKey: queryKeys.boardMetrics(boardId),
    queryFn: () => apiService.getBoardMetrics(boardId),
    enabled: !!boardId,
  });
}
