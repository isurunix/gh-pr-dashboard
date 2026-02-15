import { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useBoardStore } from '../../store/boardStore';
import type { CreateBoardRequest } from '../../types';

interface CreateBoardModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const BOARD_COLORS = [
  { value: 'gray', hex: '#8b949e' },
  { value: 'blue', hex: '#58a6ff' },
  { value: 'green', hex: '#3fb950' },
  { value: 'yellow', hex: '#d29922' },
  { value: 'red', hex: '#f85149' },
  { value: 'purple', hex: '#bc8cff' },
];

export function CreateBoardModal({ isOpen, onClose }: CreateBoardModalProps) {
  const queryClient = useQueryClient();
  const { createBoard } = useBoardStore();
  const [formData, setFormData] = useState<CreateBoardRequest>({
    name: '',
    description: '',
    color: 'blue',
  });
  const [errors, setErrors] = useState<Record<string, string>>({});

  const createMutation = useMutation({
    mutationFn: createBoard,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['boards'] });
      handleClose();
    },
    onError: (error: Error) => {
      setErrors({ submit: error.message });
    },
  });

  const handleClose = () => {
    setFormData({ name: '', description: '', color: 'blue' });
    setErrors({});
    onClose();
  };

  const validate = () => {
    const newErrors: Record<string, string> = {};
    if (!formData.name.trim()) newErrors.name = 'Board name is required';
    else if (formData.name.length > 100)
      newErrors.name = 'Must be under 100 characters';
    if (formData.description && formData.description.length > 500)
      newErrors.description = 'Must be under 500 characters';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (validate()) createMutation.mutate(formData);
  };

  if (!isOpen) return null;

  return (
    <dialog className="modal modal-open" onClick={handleClose}>
      <div className="modal-box" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-bold text-lg">Create Board</h3>
          <button
            className="btn btn-sm btn-circle btn-ghost"
            onClick={handleClose}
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

        <form onSubmit={handleSubmit}>
          <div className="flex flex-col gap-4">
            <div className="form-control">
              <label className="label">
                <span className="label-text">Name *</span>
              </label>
              <input
                type="text"
                className={`input input-bordered w-full ${
                  errors.name ? 'input-error' : ''
                }`}
                value={formData.name}
                onChange={(e) =>
                  setFormData({ ...formData, name: e.target.value })
                }
                placeholder="My Sprint Board"
                autoFocus
              />
              {errors.name && (
                <label className="label">
                  <span className="label-text-alt text-error">
                    {errors.name}
                  </span>
                </label>
              )}
            </div>

            <div className="form-control">
              <label className="label">
                <span className="label-text">Description</span>
              </label>
              <textarea
                className={`textarea textarea-bordered w-full ${
                  errors.description ? 'textarea-error' : ''
                }`}
                rows={3}
                value={formData.description}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    description: e.target.value,
                  })
                }
                placeholder="Track PRs for current sprint..."
              />
              {errors.description && (
                <label className="label">
                  <span className="label-text-alt text-error">
                    {errors.description}
                  </span>
                </label>
              )}
            </div>

            <div className="form-control">
              <label className="label">
                <span className="label-text">Color</span>
              </label>
              <div className="flex gap-2">
                {BOARD_COLORS.map((c) => (
                  <button
                    key={c.value}
                    type="button"
                    className={`w-8 h-8 rounded-full border-2 transition-all ${
                      formData.color === c.value
                        ? 'border-white scale-110'
                        : 'border-transparent hover:scale-105'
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
              <div className="alert alert-error text-sm">
                {errors.submit}
              </div>
            )}
          </div>

          <div className="modal-action">
            <button
              type="button"
              className="btn btn-ghost"
              onClick={handleClose}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn btn-primary"
              disabled={createMutation.isPending}
            >
              {createMutation.isPending ? (
                <>
                  <span className="loading loading-spinner loading-xs" />
                  Creating...
                </>
              ) : (
                'Create'
              )}
            </button>
          </div>
        </form>
      </div>
      <form method="dialog" className="modal-backdrop">
        <button onClick={handleClose}>close</button>
      </form>
    </dialog>
  );
}
