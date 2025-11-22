import { PencilIcon, PlusIcon, TrashIcon } from '@heroicons/react/24/outline';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { AddPRModal } from '../components/boards/AddPRModal';
import { DeleteBoardDialog } from '../components/boards/DeleteBoardDialog';
import { EditBoardModal } from '../components/boards/EditBoardModal';
import { KanbanBoard } from '../components/kanban/KanbanBoard';
import { useBoardStore } from '../store/boardStore';
import type { BoardPullRequest } from '../types';
import { BoardStatus } from '../types';

export default function BoardDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [showEditModal, setShowEditModal] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [showAddPRModal, setShowAddPRModal] = useState(false);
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

  // Mutation for updating PR status with optimistic updates
  const updateStatusMutation = useMutation({
    mutationFn: ({ prId, newStatus }: { prId: number; newStatus: BoardStatus }) =>
      updatePRStatusById(boardId, prId, newStatus),
    onMutate: async ({ prId, newStatus }) => {
      // Cancel any outgoing refetches
      await queryClient.cancelQueries({ queryKey: ['boardPRs', boardId] });

      // Snapshot the previous value
      const previousPRs = queryClient.getQueryData<BoardPullRequest[]>(['boardPRs', boardId]);

      // Optimistically update to the new value
      if (previousPRs) {
        queryClient.setQueryData<BoardPullRequest[]>(
          ['boardPRs', boardId],
          previousPRs.map((pr) =>
            pr.id === prId ? { ...pr, status: newStatus } : pr
          )
        );
      }

      // Return context with the previous value
      return { previousPRs };
    },
    onError: (_err, _variables, context) => {
      // Rollback to the previous value on error
      if (context?.previousPRs) {
        queryClient.setQueryData(['boardPRs', boardId], context.previousPRs);
      }
    },
    onSettled: () => {
      // Always refetch after error or success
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
            onClick={() => setShowAddPRModal(true)}
            className="px-3 py-2 text-sm font-medium text-white bg-blue-600 border border-blue-600 rounded-lg hover:bg-blue-700 flex items-center gap-2"
            aria-label="Add PR"
          >
            <PlusIcon className="w-4 h-4" />
            Add PR
          </button>
          <button
            onClick={() => setShowEditModal(true)}
            className="px-3 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 flex items-center gap-2"
            aria-label="Edit board"
          >
            <PencilIcon className="w-4 h-4" />
            Edit
          </button>
          <button
            onClick={() => setShowDeleteDialog(true)}
            className="px-3 py-2 text-sm font-medium text-red-700 bg-white border border-red-300 rounded-lg hover:bg-red-50 flex items-center gap-2"
            aria-label="Delete board"
          >
            <TrashIcon className="w-4 h-4" />
            Delete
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

      {/* Modals */}
      {showEditModal && (
        <EditBoardModal
          isOpen={showEditModal}
          onClose={() => setShowEditModal(false)}
          board={board}
        />
      )}
      <DeleteBoardDialog
        isOpen={showDeleteDialog}
        onClose={() => setShowDeleteDialog(false)}
        board={board}
      />
      <AddPRModal
        isOpen={showAddPRModal}
        onClose={() => setShowAddPRModal(false)}
        boardId={boardId}
      />
    </div>
  );
}

