import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { githubService } from '../../services/githubService';
import { useBoardStore } from '../../store/boardStore';
import type { AddPRRequest } from '../../types';
import { BoardStatus } from '../../types';

interface AddPRModalProps {
  isOpen: boolean;
  onClose: () => void;
  boardId: number;
}

const STATUS_OPTIONS = [
  { value: BoardStatus.TODO, label: 'To Do' },
  { value: BoardStatus.IN_PROGRESS, label: 'In Progress' },
  { value: BoardStatus.IN_REVIEW, label: 'In Review' },
  { value: BoardStatus.DONE, label: 'Done' },
];

export function AddPRModal({ isOpen, onClose, boardId }: AddPRModalProps) {
  const queryClient = useQueryClient();
  const { addPRToBoard } = useBoardStore();
  const [repository, setRepository] = useState('');
  const [prNumber, setPrNumber] = useState('');
  const [status, setStatus] = useState<BoardStatus>(BoardStatus.TODO);
  const [searchAttempted, setSearchAttempted] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const {
    data: prData,
    isLoading: isSearching,
    error: searchError,
  } = useQuery({
    queryKey: ['searchPR', repository, prNumber],
    queryFn: async () => {
      const num = parseInt(prNumber, 10);
      if (isNaN(num) || num <= 0) return null;
      const [owner, repo] = repository.split('/');
      if (!owner || !repo) return null;
      return githubService.getPullRequest(owner, repo, num);
    },
    enabled:
      searchAttempted &&
      !!repository &&
      !!prNumber &&
      parseInt(prNumber, 10) > 0,
    retry: false,
  });

  const addMutation = useMutation({
    mutationFn: (data: AddPRRequest) => addPRToBoard(boardId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['boardPRs', boardId] });
      handleClose();
    },
    onError: (error: Error) => {
      setErrors({ submit: error.message });
    },
  });

  const handleClose = () => {
    setRepository('');
    setPrNumber('');
    setStatus(BoardStatus.TODO);
    setSearchAttempted(false);
    setErrors({});
    onClose();
  };

  const handleSearch = () => {
    const newErrors: Record<string, string> = {};
    if (!repository.trim())
      newErrors.repository = 'Required (format: owner/repo)';
    else if (!repository.includes('/'))
      newErrors.repository = 'Use owner/repo format';
    if (!prNumber.trim()) newErrors.prNumber = 'Required';
    else if (isNaN(parseInt(prNumber, 10)) || parseInt(prNumber, 10) <= 0)
      newErrors.prNumber = 'Must be a positive number';
    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }
    setErrors({});
    setSearchAttempted(true);
  };

  const handleAdd = () => {
    if (!prData) return;
    addMutation.mutate({
      repository,
      prNumber: parseInt(prNumber, 10),
      boardStatus: status,
    });
  };

  if (!isOpen) return null;

  return (
    <dialog className="modal modal-open" onClick={handleClose}>
      <div
        className="modal-box max-w-lg"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-bold text-lg">Add Pull Request</h3>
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

        <div className="flex flex-col gap-4">
          <div className="form-control">
            <label className="label">
              <span className="label-text">Repository *</span>
            </label>
            <input
              type="text"
              className={`input input-bordered w-full ${
                errors.repository ? 'input-error' : ''
              }`}
              value={repository}
              onChange={(e) => {
                setRepository(e.target.value);
                setSearchAttempted(false);
              }}
              placeholder="owner/repo"
            />
            {errors.repository && (
              <label className="label">
                <span className="label-text-alt text-error">
                  {errors.repository}
                </span>
              </label>
            )}
          </div>

          <div className="form-control">
            <label className="label">
              <span className="label-text">PR Number *</span>
            </label>
            <input
              type="number"
              className={`input input-bordered w-full ${
                errors.prNumber ? 'input-error' : ''
              }`}
              value={prNumber}
              onChange={(e) => {
                setPrNumber(e.target.value);
                setSearchAttempted(false);
              }}
              placeholder="123"
            />
            {errors.prNumber && (
              <label className="label">
                <span className="label-text-alt text-error">
                  {errors.prNumber}
                </span>
              </label>
            )}
          </div>

          <button
            type="button"
            className="btn btn-outline w-full"
            onClick={handleSearch}
            disabled={isSearching}
          >
            {isSearching ? (
              <>
                <span className="loading loading-spinner loading-xs" />
                Searching...
              </>
            ) : (
              'Search PR'
            )}
          </button>

          {searchError && searchAttempted && (
            <div className="alert alert-error text-sm">
              PR not found. Check the repository and PR number.
            </div>
          )}

          {prData && (
            <div className="bg-base-200 rounded-lg p-4 space-y-3">
              <h4 className="text-sm font-semibold">
                #{prData.number}: {prData.title}
              </h4>
              <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-base-content/60">
                <span>
                  State:{' '}
                  <strong className="text-base-content">
                    {prData.merged_at ? 'Merged' : prData.state}
                  </strong>
                </span>
                <span>Author: {prData.user.login}</span>
                <span>
                  {prData.head.ref} &rarr; {prData.base.ref}
                </span>
              </div>

              <div>
                <label className="label">
                  <span className="label-text text-xs">Add to column</span>
                </label>
                <div className="flex gap-2 flex-wrap">
                  {STATUS_OPTIONS.map((opt) => (
                    <button
                      key={opt.value}
                      type="button"
                      className={`btn btn-sm ${
                        status === opt.value
                          ? 'btn-primary'
                          : 'btn-ghost'
                      }`}
                      onClick={() => setStatus(opt.value)}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {errors.submit && (
            <div className="alert alert-error text-sm">
              {errors.submit}
            </div>
          )}
        </div>

        <div className="modal-action">
          <button className="btn btn-ghost" onClick={handleClose}>
            Cancel
          </button>
          <button
            className="btn btn-primary"
            onClick={handleAdd}
            disabled={!prData || addMutation.isPending}
          >
            {addMutation.isPending ? (
              <>
                <span className="loading loading-spinner loading-xs" />
                Adding...
              </>
            ) : (
              'Add to Board'
            )}
          </button>
        </div>
      </div>
      <form method="dialog" className="modal-backdrop">
        <button onClick={handleClose}>close</button>
      </form>
    </dialog>
  );
}
