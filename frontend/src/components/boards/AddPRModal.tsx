import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { githubService } from '../../services/githubService';
import { useBoardStore } from '../../store/boardStore';
import type { AddPRRequest } from '../../types';
import { BoardStatus } from '../../types';
import styles from './BoardModals.module.scss';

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
    <div className="modal-overlay" onClick={handleClose}>
      <div
        className="modal modal--lg"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-header">
          <h2>Add Pull Request</h2>
          <button className="modal-close" onClick={handleClose}>
            <svg width="18" height="18" viewBox="0 0 16 16" fill="currentColor">
              <path d="M3.72 3.72a.75.75 0 0 1 1.06 0L8 6.94l3.22-3.22a.75.75 0 1 1 1.06 1.06L9.06 8l3.22 3.22a.75.75 0 1 1-1.06 1.06L8 9.06l-3.22 3.22a.75.75 0 0 1-1.06-1.06L6.94 8 3.72 4.78a.75.75 0 0 1 0-1.06Z" />
            </svg>
          </button>
        </div>

        <div className="modal-body">
          <div className="form-group">
            <label>Repository *</label>
            <input
              type="text"
              className={`input ${errors.repository ? 'has-error' : ''}`}
              value={repository}
              onChange={(e) => {
                setRepository(e.target.value);
                setSearchAttempted(false);
              }}
              placeholder="owner/repo"
            />
            {errors.repository && (
              <p className="form-error">{errors.repository}</p>
            )}
          </div>

          <div className="form-group">
            <label>PR Number *</label>
            <input
              type="number"
              className={`input ${errors.prNumber ? 'has-error' : ''}`}
              value={prNumber}
              onChange={(e) => {
                setPrNumber(e.target.value);
                setSearchAttempted(false);
              }}
              placeholder="123"
            />
            {errors.prNumber && (
              <p className="form-error">{errors.prNumber}</p>
            )}
          </div>

          <button
            type="button"
            className="btn btn-outline"
            onClick={handleSearch}
            disabled={isSearching}
            style={{ width: '100%', justifyContent: 'center', marginBottom: 16 }}
          >
            {isSearching ? 'Searching...' : 'Search PR'}
          </button>

          {searchError && searchAttempted && (
            <div className="alert alert-error" style={{ marginBottom: 16 }}>
              PR not found. Check the repository and PR number.
            </div>
          )}

          {prData && (
            <div className={styles.prPreview}>
              <h4 className={styles.prPreviewTitle}>
                #{prData.number}: {prData.title}
              </h4>
              <div className={styles.prPreviewMeta}>
                <span>
                  State:{' '}
                  <strong>
                    {prData.merged_at ? 'Merged' : prData.state}
                  </strong>
                </span>
                <span>Author: {prData.user.login}</span>
                <span>
                  {prData.head.ref} &rarr; {prData.base.ref}
                </span>
              </div>

              <div className={styles.statusPicker}>
                <label style={{ fontSize: '0.8125rem', color: '#8b949e', marginBottom: 8, display: 'block' }}>
                  Add to column
                </label>
                <div className={styles.statusOptions}>
                  {STATUS_OPTIONS.map((opt) => (
                    <button
                      key={opt.value}
                      type="button"
                      className={`${styles.statusOption} ${
                        status === opt.value ? styles.statusSelected : ''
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
            <div className="alert alert-error">{errors.submit}</div>
          )}
        </div>

        <div className="modal-footer">
          <button className="btn btn-ghost" onClick={handleClose}>
            Cancel
          </button>
          <button
            className="btn btn-primary"
            onClick={handleAdd}
            disabled={!prData || addMutation.isPending}
          >
            {addMutation.isPending ? 'Adding...' : 'Add to Board'}
          </button>
        </div>
      </div>
    </div>
  );
}
