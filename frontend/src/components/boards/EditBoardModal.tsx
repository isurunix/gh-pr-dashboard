import { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useBoardStore } from '../../store/boardStore';
import type { Board, UpdateBoardRequest } from '../../types';
import styles from './BoardModals.module.scss';

interface EditBoardModalProps {
  isOpen: boolean;
  onClose: () => void;
  board: Board;
}

const BOARD_COLORS = [
  { value: 'gray', hex: '#8b949e' },
  { value: 'blue', hex: '#58a6ff' },
  { value: 'green', hex: '#3fb950' },
  { value: 'yellow', hex: '#d29922' },
  { value: 'red', hex: '#f85149' },
  { value: 'purple', hex: '#bc8cff' },
];

export function EditBoardModal({ isOpen, onClose, board }: EditBoardModalProps) {
  const queryClient = useQueryClient();
  const { updateBoard } = useBoardStore();
  const [formData, setFormData] = useState<UpdateBoardRequest>({
    name: board.name,
    description: board.description ?? undefined,
    color: board.color ?? undefined,
  });
  const [errors, setErrors] = useState<Record<string, string>>({});

  const updateMutation = useMutation({
    mutationFn: (data: UpdateBoardRequest) => updateBoard(board.id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['boards'] });
      queryClient.invalidateQueries({ queryKey: ['board', board.id] });
      handleClose();
    },
    onError: (error: Error) => {
      setErrors({ submit: error.message });
    },
  });

  const handleClose = () => {
    setErrors({});
    onClose();
  };

  const validate = () => {
    const newErrors: Record<string, string> = {};
    if (!formData.name || !formData.name.trim())
      newErrors.name = 'Board name is required';
    else if (formData.name.length > 100)
      newErrors.name = 'Must be under 100 characters';
    if (formData.description && formData.description.length > 500)
      newErrors.description = 'Must be under 500 characters';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (validate()) updateMutation.mutate(formData);
  };

  if (!isOpen) return null;

  return (
    <div className="modal-overlay" onClick={handleClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>Edit Board</h2>
          <button className="modal-close" onClick={handleClose}>
            <svg width="18" height="18" viewBox="0 0 16 16" fill="currentColor">
              <path d="M3.72 3.72a.75.75 0 0 1 1.06 0L8 6.94l3.22-3.22a.75.75 0 1 1 1.06 1.06L9.06 8l3.22 3.22a.75.75 0 1 1-1.06 1.06L8 9.06l-3.22 3.22a.75.75 0 0 1-1.06-1.06L6.94 8 3.72 4.78a.75.75 0 0 1 0-1.06Z" />
            </svg>
          </button>
        </div>
        <form onSubmit={handleSubmit}>
          <div className="modal-body">
            <div className="form-group">
              <label>Name *</label>
              <input
                type="text"
                className={`input ${errors.name ? 'has-error' : ''}`}
                value={formData.name}
                onChange={(e) =>
                  setFormData({ ...formData, name: e.target.value })
                }
              />
              {errors.name && <p className="form-error">{errors.name}</p>}
            </div>

            <div className="form-group">
              <label>Description</label>
              <textarea
                className={`input ${errors.description ? 'has-error' : ''}`}
                rows={3}
                value={formData.description}
                onChange={(e) =>
                  setFormData({ ...formData, description: e.target.value })
                }
              />
              {errors.description && (
                <p className="form-error">{errors.description}</p>
              )}
            </div>

            <div className="form-group">
              <label>Color</label>
              <div className={styles.colorPicker}>
                {BOARD_COLORS.map((c) => (
                  <button
                    key={c.value}
                    type="button"
                    className={`${styles.colorSwatch} ${
                      formData.color === c.value ? styles.colorSelected : ''
                    }`}
                    style={{ background: c.hex }}
                    onClick={() =>
                      setFormData({ ...formData, color: c.value })
                    }
                    title={c.value}
                  />
                ))}
              </div>
            </div>

            {errors.submit && (
              <div className="alert alert-error">{errors.submit}</div>
            )}
          </div>
          <div className="modal-footer">
            <button type="button" className="btn btn-ghost" onClick={handleClose}>
              Cancel
            </button>
            <button
              type="submit"
              className="btn btn-primary"
              disabled={updateMutation.isPending}
            >
              {updateMutation.isPending ? 'Saving...' : 'Save'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
