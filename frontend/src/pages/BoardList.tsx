import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CreateBoardModal } from '../components/boards/CreateBoardModal';
import { useBoards } from '../hooks/useBoards';
import type { Board } from '../types';

const BOARD_COLORS: Record<string, string> = {
  gray: '#8b949e',
  blue: '#58a6ff',
  green: '#3fb950',
  yellow: '#d29922',
  red: '#f85149',
  purple: '#bc8cff',
};

export default function BoardList() {
  const navigate = useNavigate();
  const { data: boards = [], isLoading: loading, error } = useBoards();
  const [showCreateModal, setShowCreateModal] = useState(false);

  if (loading) {
    return (
      <div className="flex flex-col gap-5">
        <div className="flex items-center justify-between">
          <h1 className="text-xl font-semibold">Boards</h1>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="skeleton h-24 rounded-lg" />
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col gap-5">
        <div role="alert" className="alert alert-error">
          Error loading boards: {error.message || 'Unknown error'}
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-5">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold">Boards</h1>
        <button
          className="btn btn-primary btn-sm"
          onClick={() => setShowCreateModal(true)}
        >
          <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
            <path d="M7.75 2a.75.75 0 0 1 .75.75V7h4.25a.75.75 0 0 1 0 1.5H8.5v4.25a.75.75 0 0 1-1.5 0V8.5H2.75a.75.75 0 0 1 0-1.5H7V2.75A.75.75 0 0 1 7.75 2Z" />
          </svg>
          New Board
        </button>
      </div>

      {boards.length === 0 ? (
        <div className="text-center py-12 text-base-content/50 text-sm">
          <p className="mb-4">No boards yet. Create one to start tracking PRs.</p>
          <button
            className="btn btn-primary btn-sm"
            onClick={() => setShowCreateModal(true)}
          >
            Create Board
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {boards.map((board: Board) => (
            <button
              key={board.id}
              className="card bg-base-200 hover:bg-base-300 transition-colors cursor-pointer text-left"
              onClick={() => navigate(`/boards/${board.id}`)}
            >
              <div className="card-body p-4 gap-2">
                <div className="flex items-center gap-2">
                  <span
                    className="w-3 h-3 rounded-full shrink-0"
                    style={{
                      background:
                        BOARD_COLORS[board.color || ''] || board.color || '#58a6ff',
                    }}
                  />
                  <h3 className="font-medium truncate">{board.name}</h3>
                </div>
                {board.description && (
                  <p className="text-sm text-base-content/50 truncate">
                    {board.description}
                  </p>
                )}
                <div className="flex items-center justify-between text-xs text-base-content/40 mt-1">
                  <span>
                    {('pullRequestCount' in board
                      ? board.pullRequestCount
                      : 0) as number}{' '}
                    PRs
                  </span>
                  <span>{new Date(board.updatedAt).toLocaleDateString()}</span>
                </div>
              </div>
            </button>
          ))}
        </div>
      )}

      <CreateBoardModal
        isOpen={showCreateModal}
        onClose={() => setShowCreateModal(false)}
      />
    </div>
  );
}
