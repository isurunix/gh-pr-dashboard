import { Dialog, Transition } from '@headlessui/react';
import { MagnifyingGlassIcon, XMarkIcon } from '@heroicons/react/24/outline';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Fragment, useState } from 'react';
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
  { value: BoardStatus.TODO, label: 'To Do', color: 'bg-gray-500' },
  { value: BoardStatus.IN_PROGRESS, label: 'In Progress', color: 'bg-blue-500' },
  { value: BoardStatus.IN_REVIEW, label: 'In Review', color: 'bg-yellow-500' },
  { value: BoardStatus.DONE, label: 'Done', color: 'bg-green-500' },
];

export function AddPRModal({ isOpen, onClose, boardId }: AddPRModalProps) {
  const queryClient = useQueryClient();
  const { addPRToBoard } = useBoardStore();
  const [repository, setRepository] = useState('');
  const [prNumber, setPrNumber] = useState('');
  const [status, setStatus] = useState<BoardStatus>(BoardStatus.TODO);
  const [searchAttempted, setSearchAttempted] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  // Fetch PR details when repository and prNumber are valid
  const { data: prData, isLoading: isSearching, error: searchError } = useQuery({
    queryKey: ['searchPR', repository, prNumber],
    queryFn: async () => {
      const num = parseInt(prNumber, 10);
      if (isNaN(num) || num <= 0) return null;
      const [owner, repo] = repository.split('/');
      if (!owner || !repo) return null;
      return githubService.getPullRequest(owner, repo, num);
    },
    enabled: searchAttempted && !!repository && !!prNumber && parseInt(prNumber, 10) > 0,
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
    if (!repository.trim()) {
      newErrors.repository = 'Repository is required (format: owner/repo)';
    } else if (!repository.includes('/')) {
      newErrors.repository = 'Invalid format. Use owner/repo (e.g., facebook/react)';
    }
    if (!prNumber.trim()) {
      newErrors.prNumber = 'PR number is required';
    } else if (isNaN(parseInt(prNumber, 10)) || parseInt(prNumber, 10) <= 0) {
      newErrors.prNumber = 'PR number must be a positive integer';
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setErrors({});
    setSearchAttempted(true);
  };

  const handleAdd = () => {
    if (!prData) return;

    const data: AddPRRequest = {
      repository,
      prNumber: parseInt(prNumber, 10),
      boardStatus: status,
    };

    addMutation.mutate(data);
  };

  return (
    <Transition appear show={isOpen} as={Fragment}>
      <Dialog as="div" className="relative z-50" onClose={handleClose}>
        <Transition.Child
          as={Fragment}
          enter="ease-out duration-300"
          enterFrom="opacity-0"
          enterTo="opacity-100"
          leave="ease-in duration-200"
          leaveFrom="opacity-100"
          leaveTo="opacity-0"
        >
          <div className="fixed inset-0 bg-black bg-opacity-25" />
        </Transition.Child>

        <div className="fixed inset-0 overflow-y-auto">
          <div className="flex min-h-full items-center justify-center p-4 text-center">
            <Transition.Child
              as={Fragment}
              enter="ease-out duration-300"
              enterFrom="opacity-0 scale-95"
              enterTo="opacity-100 scale-100"
              leave="ease-in duration-200"
              leaveFrom="opacity-100 scale-100"
              leaveTo="opacity-0 scale-95"
            >
              <Dialog.Panel className="w-full max-w-lg transform overflow-hidden rounded-2xl bg-white p-6 text-left align-middle shadow-xl transition-all">
                <div className="flex items-center justify-between mb-4">
                  <Dialog.Title
                    as="h3"
                    className="text-lg font-medium leading-6 text-gray-900"
                  >
                    Add Pull Request to Board
                  </Dialog.Title>
                  <button
                    onClick={handleClose}
                    className="text-gray-400 hover:text-gray-500"
                  >
                    <XMarkIcon className="h-6 w-6" />
                  </button>
                </div>

                {/* Search Form */}
                <div className="mb-4">
                  <label
                    htmlFor="repository"
                    className="block text-sm font-medium text-gray-700 mb-1"
                  >
                    Repository *
                  </label>
                  <input
                    type="text"
                    id="repository"
                    value={repository}
                    onChange={(e) => {
                      setRepository(e.target.value);
                      setSearchAttempted(false);
                    }}
                    className={`block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm ${
                      errors.repository ? 'border-red-300' : ''
                    }`}
                    placeholder="owner/repo (e.g., facebook/react)"
                  />
                  {errors.repository && (
                    <p className="mt-1 text-sm text-red-600">{errors.repository}</p>
                  )}
                </div>

                <div className="mb-4">
                  <label
                    htmlFor="prNumber"
                    className="block text-sm font-medium text-gray-700 mb-1"
                  >
                    PR Number *
                  </label>
                  <input
                    type="number"
                    id="prNumber"
                    value={prNumber}
                    onChange={(e) => {
                      setPrNumber(e.target.value);
                      setSearchAttempted(false);
                    }}
                    className={`block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm ${
                      errors.prNumber ? 'border-red-300' : ''
                    }`}
                    placeholder="123"
                  />
                  {errors.prNumber && (
                    <p className="mt-1 text-sm text-red-600">{errors.prNumber}</p>
                  )}
                </div>

                <button
                  onClick={handleSearch}
                  disabled={isSearching}
                  className="w-full mb-4 px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700 disabled:opacity-50 flex items-center justify-center gap-2"
                >
                  <MagnifyingGlassIcon className="h-5 w-5" />
                  {isSearching ? 'Searching...' : 'Search PR'}
                </button>

                {/* Search Error */}
                {searchError && searchAttempted && (
                  <div className="mb-4 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">
                    PR not found. Please check the repository and PR number.
                  </div>
                )}

                {/* PR Details */}
                {prData && (
                  <div className="border border-gray-200 rounded-lg p-4 mb-4">
                    <h4 className="font-semibold text-gray-900 mb-2">
                      #{prData.number}: {prData.title}
                    </h4>
                    <div className="text-sm text-gray-600 space-y-1">
                      <p>
                        <span className="font-medium">State:</span>{' '}
                        <span
                          className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${
                            prData.state === 'open'
                              ? 'bg-green-100 text-green-800'
                              : prData.state === 'closed'
                              ? prData.merged_at
                                ? 'bg-purple-100 text-purple-800'
                                : 'bg-red-100 text-red-800'
                              : 'bg-gray-100 text-gray-800'
                          }`}
                        >
                          {prData.merged_at ? 'Merged' : prData.state}
                        </span>
                      </p>
                      <p>
                        <span className="font-medium">Author:</span> {prData.user.login}
                      </p>
                      <p>
                        <span className="font-medium">Branch:</span> {prData.head.ref} →{' '}
                        {prData.base.ref}
                      </p>
                    </div>

                    {/* Status Selection */}
                    <div className="mt-4">
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Add to Column
                      </label>
                      <div className="grid grid-cols-2 gap-2">
                        {STATUS_OPTIONS.map((option) => (
                          <button
                            key={option.value}
                            type="button"
                            onClick={() => setStatus(option.value)}
                            className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                              status === option.value
                                ? 'bg-blue-600 text-white'
                                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                            }`}
                          >
                            {option.label}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                {/* Submit Error */}
                {errors.submit && (
                  <div className="mb-4 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">
                    {errors.submit}
                  </div>
                )}

                {/* Actions */}
                <div className="flex gap-3 justify-end">
                  <button
                    type="button"
                    onClick={handleClose}
                    className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={handleAdd}
                    disabled={!prData || addMutation.isPending}
                    className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700 disabled:opacity-50"
                  >
                    {addMutation.isPending ? 'Adding...' : 'Add to Board'}
                  </button>
                </div>
              </Dialog.Panel>
            </Transition.Child>
          </div>
        </div>
      </Dialog>
    </Transition>
  );
}
