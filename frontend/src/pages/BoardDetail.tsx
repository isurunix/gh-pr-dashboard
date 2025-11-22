import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useNavigate, useParams } from 'react-router-dom';
import { KanbanBoard } from '../components/kanban/KanbanBoard';
import { useBoardStore } from '../store/boardStore';
import { BoardStatus } from '../types';

export default function BoardDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { fetchBoard, fetchBoardPRs, updatePRStatusById } = useBoardStore();

  const boardId = parseInt(id || '0');

  // Fetch board details
  const { data: board, isLoading: boardLoading, error: boardError } = useQuery({
    queryKey: ['board', boardId],
    queryFn: () => fetchBoard(boardId).then(() => useBoardStore.getState().currentBoard),
    enabled: !!boardId,
  });

  // Fetch board PRs
  const { data: pullRequests = [], isLoading: prsLoading } = useQuery({
    queryKey: ['boardPRs', boardId],
    queryFn: () => fetchBoardPRs(boardId),
    enabled: !!boardId,
    refetchInterval: 30000, // Refresh every 30 seconds
  });

  // Mutation for updating PR status
  const updateStatusMutation = useMutation({
    mutationFn: ({ prId, newStatus }: { prId: number; newStatus: BoardStatus }) =>
      updatePRStatusById(boardId, prId, newStatus),
    onSuccess: () => {
      // Invalidate and refetch
      queryClient.invalidateQueries({ queryKey: ['boardPRs', boardId] });
    },
  });

  const handleUpdatePRStatus = async (prId: number, newStatus: BoardStatus) => {
    await updateStatusMutation.mutateAsync({ prId, newStatus });
  };

  if (boardLoading || prsLoading) {
    return (
      <div className="px-4 py-6 sm:px-0">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-200 rounded w-1/4 mb-6"></div>
          <div className="h-64 bg-gray-200 rounded"></div>
        </div>
      </div>
    );
  }

  if (boardError || !board) {
    return (
      <div className="px-4 py-6 sm:px-0">
        <div className="bg-red-50 border border-red-200 rounded-lg p-6">
          <h2 className="text-lg font-semibold text-red-900 mb-2">Board Not Found</h2>
          <p className="text-red-700 mb-4">The board you're looking for doesn't exist.</p>
          <button
            onClick={() => navigate('/boards')}
            className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700"
          >
            Back to Boards
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full px-4 py-6 sm:px-0">
      {/* Board Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <div className="flex items-center gap-3">
            <button
              onClick={() => navigate('/boards')}
              className="text-gray-400 hover:text-gray-600 transition-colors"
              aria-label="Back to boards"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
            </button>
            <h1 className="text-2xl font-bold text-gray-900">{board.name}</h1>
            {board.color && (
              <span
                className="w-4 h-4 rounded-full"
                style={{ backgroundColor: board.color }}
              />
            )}
          </div>
          {board.description && (
            <p className="text-gray-600 mt-1 ml-9">{board.description}</p>
          )}
        </div>
        <div className="flex items-center gap-2">
          <span className="text-sm text-gray-600">
            {pullRequests.length} {pullRequests.length === 1 ? 'PR' : 'PRs'}
          </span>
          <button
            className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50"
            aria-label="Board settings"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
          </button>
        </div>
      </div>

      {/* Kanban Board */}
      <div className="flex-1 overflow-hidden">
        <KanbanBoard
          pullRequests={pullRequests}
          onUpdatePRStatus={handleUpdatePRStatus}
        />
      </div>
    </div>
  );
}

