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

  const {
    data: board,
    isLoading: boardLoading,
    error: boardError,
  } = useQuery({
    queryKey: ['board', boardId],
    queryFn: () =>
      fetchBoard(boardId).then(() => useBoardStore.getState().currentBoard),
    enabled: !!boardId,
  });

  const { data: pullRequests = [], isLoading: prsLoading } = useQuery({
    queryKey: ['boardPRs', boardId],
    queryFn: () => fetchBoardPRs(boardId),
    enabled: !!boardId,
    refetchInterval: 30000,
  });

  const updateStatusMutation = useMutation({
    mutationFn: ({ prId, newStatus }: { prId: number; newStatus: BoardStatus }) =>
      updatePRStatusById(boardId, prId, newStatus),
    onMutate: async ({ prId, newStatus }) => {
      await queryClient.cancelQueries({ queryKey: ['boardPRs', boardId] });
      const previousPRs = queryClient.getQueryData<BoardPullRequest[]>([
        'boardPRs',
        boardId,
      ]);
      if (previousPRs) {
        queryClient.setQueryData<BoardPullRequest[]>(
          ['boardPRs', boardId],
          previousPRs.map((pr) =>
            pr.id === prId ? { ...pr, status: newStatus } : pr
          )
        );
      }
      return { previousPRs };
    },
    onError: (_err, _variables, context) => {
      if (context?.previousPRs) {
        queryClient.setQueryData(['boardPRs', boardId], context.previousPRs);
      }
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ['boardPRs', boardId] });
    },
  });

  const handleUpdatePRStatus = async (
    prId: number,
    newStatus: BoardStatus
  ) => {
    await updateStatusMutation.mutateAsync({ prId, newStatus });
  };

  if (boardLoading || prsLoading) {
    return (
      <div className="flex flex-col gap-4">
        <div className="skeleton h-8 w-48" />
        <div className="skeleton h-96" />
      </div>
    );
  }

  if (boardError || !board) {
    return (
      <div className="flex flex-col gap-4">
        <div role="alert" className="alert alert-error">
          <span>Board not found.</span>
          <button className="btn btn-ghost btn-sm" onClick={() => navigate('/boards')}>
            Back to Boards
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <button
            className="btn btn-ghost btn-sm btn-square"
            onClick={() => navigate('/boards')}
            aria-label="Back"
          >
            <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
              <path fillRule="evenodd" d="M9.78 12.78a.75.75 0 0 1-1.06 0L4.47 8.53a.75.75 0 0 1 0-1.06l4.25-4.25a.75.75 0 1 1 1.06 1.06L6.06 8l3.72 3.72a.75.75 0 0 1 0 1.06Z" />
            </svg>
          </button>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-lg font-semibold">{board.name}</h1>
              {board.color && (
                <span
                  className="w-2.5 h-2.5 rounded-full"
                  style={{ background: board.color }}
                />
              )}
              <span className="badge badge-sm badge-ghost">
                {pullRequests.length} {pullRequests.length === 1 ? 'PR' : 'PRs'}
              </span>
            </div>
            {board.description && (
              <p className="text-sm text-base-content/50">{board.description}</p>
            )}
          </div>
        </div>
        <div className="flex gap-2">
          <button
            className="btn btn-primary btn-sm"
            onClick={() => setShowAddPRModal(true)}
          >
            <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
              <path d="M7.75 2a.75.75 0 0 1 .75.75V7h4.25a.75.75 0 0 1 0 1.5H8.5v4.25a.75.75 0 0 1-1.5 0V8.5H2.75a.75.75 0 0 1 0-1.5H7V2.75A.75.75 0 0 1 7.75 2Z" />
            </svg>
            Add PR
          </button>
          <button
            className="btn btn-outline btn-sm"
            onClick={() => setShowEditModal(true)}
          >
            Edit
          </button>
          <button
            className="btn btn-outline btn-error btn-sm"
            onClick={() => setShowDeleteDialog(true)}
          >
            Delete
          </button>
        </div>
      </div>

      <div className="overflow-x-auto -mx-6 px-6">
        <KanbanBoard
          pullRequests={pullRequests}
          onUpdatePRStatus={handleUpdatePRStatus}
        />
      </div>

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
