import { PlusIcon } from '@heroicons/react/24/outline';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CreateBoardModal } from '../components/boards/CreateBoardModal';
import { useBoards } from '../hooks/useBoards';
import type { Board } from '../types';

export default function BoardList() {
  const navigate = useNavigate();
  const { data: boards = [], isLoading: loading, error } = useBoards();
  const [showCreateModal, setShowCreateModal] = useState(false);

  const handleBoardClick = (boardId: number) => {
    navigate(`/boards/${boardId}`);
  };

  if (loading) {
    return (
      <div className="px-4 py-6 sm:px-0">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-200 rounded w-1/4 mb-6"></div>
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-48 bg-gray-200 rounded"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="px-4 py-6 sm:px-0">
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">
          Error loading boards: {error.message || 'Unknown error'}
        </div>
      </div>
    );
  }

  return (
    <div className="px-4 py-6 sm:px-0">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-900">My Boards</h1>
        <button
          onClick={() => setShowCreateModal(true)}
          className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
        >
          <PlusIcon className="h-5 w-5" />
          New Board
        </button>
      </div>

      {/* Empty State */}
      {boards.length === 0 ? (
        <div className="text-center py-12">
          <svg
            className="mx-auto h-12 w-12 text-gray-400"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"
            ></path>
          </svg>
          <h3 className="mt-2 text-sm font-semibold text-gray-900">No boards</h3>
          <p className="mt-1 text-sm text-gray-500">Get started by creating a new board.</p>
          <div className="mt-6">
            <button
              onClick={() => setShowCreateModal(true)}
              className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              <PlusIcon className="h-5 w-5" />
              Create Board
            </button>
          </div>
        </div>
      ) : (
        /* Board Grid */
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {boards.map((board: Board) => (
            <button
              key={board.id}
              onClick={() => handleBoardClick(board.id)}
              className="text-left bg-white border border-gray-200 rounded-lg p-6 hover:shadow-md transition-shadow cursor-pointer"
            >
              <div className="flex items-start justify-between mb-3">
                <h3 className="text-lg font-semibold text-gray-900 flex-1 mr-2">
                  {board.name}
                </h3>
                <span
                  className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                    board.color === 'blue'
                      ? 'bg-blue-100 text-blue-800'
                      : board.color === 'green'
                      ? 'bg-green-100 text-green-800'
                      : board.color === 'yellow'
                      ? 'bg-yellow-100 text-yellow-800'
                      : board.color === 'red'
                      ? 'bg-red-100 text-red-800'
                      : board.color === 'purple'
                      ? 'bg-purple-100 text-purple-800'
                      : 'bg-gray-100 text-gray-800'
                  }`}
                >
                  {board.color}
                </span>
              </div>
              {board.description && (
                <p className="text-sm text-gray-600 mb-4 line-clamp-2">{board.description}</p>
              )}
              <div className="flex items-center justify-between text-sm text-gray-500">
                <span>{('pullRequestCount' in board ? board.pullRequestCount : 0) as number} PRs</span>
                <span className="text-xs">
                  {new Date(board.updatedAt).toLocaleDateString()}
                </span>
              </div>
            </button>
          ))}
        </div>
      )}

      {/* Create Board Modal */}
      <CreateBoardModal
        isOpen={showCreateModal}
        onClose={() => setShowCreateModal(false)}
      />
    </div>
  );
}
