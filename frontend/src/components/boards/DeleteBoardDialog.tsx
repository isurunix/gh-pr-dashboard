import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { useBoardStore } from '../../store/boardStore';
import type { Board } from '../../types';

interface DeleteBoardDialogProps {
  isOpen: boolean;
  onClose: () => void;
  board: Board;
}

export function DeleteBoardDialog({
  isOpen,
  onClose,
  board,
}: DeleteBoardDialogProps) {
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const { deleteBoard } = useBoardStore();

  const deleteMutation = useMutation({
    mutationFn: () => deleteBoard(board.id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['boards'] });
      onClose();
      navigate('/boards');
    },
  });

  if (!isOpen) return null;

  return (
    <dialog className="modal modal-open" onClick={onClose}>
      <div className="modal-box" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-bold text-lg">Delete Board</h3>
          <button
            className="btn btn-sm btn-circle btn-ghost"
            onClick={onClose}
          >
            <svg
              width="18"
              height="18"
              viewBox="0 0 16 16"
              fill="currentColor"
            >
              <path d="M3.72 3.72a.75.75 0 0 1 1.06 0L8 6.94l3.22-3.22a.75.75 0 1 1 1.06 1.06L9.06 8l3.22 3.22a.75.75 0 1 1-1.06 1.06L8 9.06l-3.22 3.22a.75.75 0 0 1-1.06-1.06L6.94 8 3.72 4.78a.75.75 0 0 1 0-1.06Z" />
            </svg>
          </button>
        </div>

        <div className="py-2">
          <p className="text-sm text-base-content/60 mb-2">
            Are you sure you want to delete{' '}
            <strong className="text-base-content">{board.name}</strong>?
            This action cannot be undone.
          </p>
          <p className="text-xs text-base-content/40">
            All pull request associations with this board will be removed.
          </p>

          {deleteMutation.isError && (
            <div className="alert alert-error text-sm mt-3">
              Error: {(deleteMutation.error as Error).message}
            </div>
          )}
        </div>

        <div className="modal-action">
          <button
            className="btn btn-ghost"
            onClick={onClose}
            disabled={deleteMutation.isPending}
          >
            Cancel
          </button>
          <button
            className="btn btn-error"
            onClick={() => deleteMutation.mutate()}
            disabled={deleteMutation.isPending}
          >
            {deleteMutation.isPending ? (
              <>
                <span className="loading loading-spinner loading-xs" />
                Deleting...
              </>
            ) : (
              'Delete'
            )}
          </button>
        </div>
      </div>
      <form method="dialog" className="modal-backdrop">
        <button onClick={onClose}>close</button>
      </form>
    </dialog>
  );
}
