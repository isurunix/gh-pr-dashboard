import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CreateBoardModal } from '../components/boards/CreateBoardModal';
import { useBoards } from '../hooks/useBoards';
import type { Board } from '../types';
import styles from './BoardList.module.scss';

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
      <div className={styles.page}>
        <div className={styles.header}>
          <h1 className={styles.pageTitle}>Boards</h1>
        </div>
        <div className={styles.grid}>
          {[1, 2, 3].map((i) => (
            <div key={i} className="skeleton" style={{ height: 100 }} />
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className={styles.page}>
        <div className="alert alert-error">
          Error loading boards: {error.message || 'Unknown error'}
        </div>
      </div>
    );
  }

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <h1 className={styles.pageTitle}>Boards</h1>
        <button
          className="btn btn-primary"
          onClick={() => setShowCreateModal(true)}
        >
          <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
            <path d="M7.75 2a.75.75 0 0 1 .75.75V7h4.25a.75.75 0 0 1 0 1.5H8.5v4.25a.75.75 0 0 1-1.5 0V8.5H2.75a.75.75 0 0 1 0-1.5H7V2.75A.75.75 0 0 1 7.75 2Z" />
          </svg>
          New Board
        </button>
      </div>

      {boards.length === 0 ? (
        <div className={styles.empty}>
          <p>No boards yet. Create one to start tracking PRs.</p>
          <button
            className="btn btn-primary"
            onClick={() => setShowCreateModal(true)}
          >
            Create Board
          </button>
        </div>
      ) : (
        <div className={styles.grid}>
          {boards.map((board: Board) => (
            <button
              key={board.id}
              className={styles.boardCard}
              onClick={() => navigate(`/boards/${board.id}`)}
            >
              <div className={styles.cardHeader}>
                <span
                  className={styles.dot}
                  style={{
                    background:
                      BOARD_COLORS[board.color || ''] || board.color || '#58a6ff',
                  }}
                />
                <h3 className={styles.boardName}>{board.name}</h3>
              </div>
              {board.description && (
                <p className={styles.boardDesc}>{board.description}</p>
              )}
              <div className={styles.cardFooter}>
                <span>
                  {('pullRequestCount' in board
                    ? board.pullRequestCount
                    : 0) as number}{' '}
                  PRs
                </span>
                <span>{new Date(board.updatedAt).toLocaleDateString()}</span>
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
