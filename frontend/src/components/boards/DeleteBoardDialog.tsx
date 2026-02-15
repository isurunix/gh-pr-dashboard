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
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>Delete Board</h2>
          <button className="modal-close" onClick={onClose}>
            <svg width="18" height="18" viewBox="0 0 16 16" fill="currentColor">
              <path d="M3.72 3.72a.75.75 0 0 1 1.06 0L8 6.94l3.22-3.22a.75.75 0 1 1 1.06 1.06L9.06 8l3.22 3.22a.75.75 0 1 1-1.06 1.06L8 9.06l-3.22 3.22a.75.75 0 0 1-1.06-1.06L6.94 8 3.72 4.78a.75.75 0 0 1 0-1.06Z" />
            </svg>
          </button>
        </div>
        <div className="modal-body">
          <p style={{ fontSize: '0.875rem', color: '#8b949e', marginBottom: 8 }}>
            Are you sure you want to delete <strong style={{ color: '#e6edf3' }}>{board.name}</strong>?
            This action cannot be undone.
          </p>
          <p style={{ fontSize: '0.8125rem', color: '#6e7681' }}>
            All pull request associations with this board will be removed.
          </p>

          {deleteMutation.isError && (
            <div className="alert alert-error" style={{ marginTop: 12 }}>
              Error: {(deleteMutation.error as Error).message}
            </div>
          )}
        </div>
        <div className="modal-footer">
          <button
            className="btn btn-ghost"
            onClick={onClose}
            disabled={deleteMutation.isPending}
          >
            Cancel
          </button>
          <button
            className="btn btn-danger"
            onClick={() => deleteMutation.mutate()}
            disabled={deleteMutation.isPending}
          >
            {deleteMutation.isPending ? 'Deleting...' : 'Delete'}
          </button>
        </div>
      </div>
    </div>
  );
}
