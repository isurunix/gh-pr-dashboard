import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { MetricCard } from '../components/dashboard/MetricCard';
import { MetricsChart } from '../components/dashboard/MetricsChart';
import { apiService } from '../services/apiService';
import type { Board, StatusCount } from '../types';
import styles from './Dashboard.module.scss';

export default function Dashboard() {
  const {
    data: metrics,
    isLoading,
    error,
    refetch,
  } = useQuery({
    queryKey: ['dashboard-metrics'],
    queryFn: () => apiService.getDashboardMetrics(),
  });

  const { data: boards } = useQuery({
    queryKey: ['boards'],
    queryFn: () => apiService.getAllBoards(),
  });

  if (isLoading) {
    return (
      <div className={styles.page}>
        <h1 className={styles.pageTitle}>Dashboard</h1>
        <div className={styles.grid4}>
          {[...Array(4)].map((_, i) => (
            <div key={i} className="skeleton" style={{ height: 96 }} />
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className={styles.page}>
        <h1 className={styles.pageTitle}>Dashboard</h1>
        <div className="alert alert-error">
          Failed to load metrics.{' '}
          <button className="btn btn-ghost" onClick={() => refetch()}>
            Retry
          </button>
        </div>
      </div>
    );
  }

  const getCount = (status: string) =>
    metrics?.overallStatusCounts.find((s: StatusCount) => s.status === status)
      ?.count || 0;

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <h1 className={styles.pageTitle}>Dashboard</h1>
        <button className="btn btn-ghost" onClick={() => refetch()}>
          Refresh
        </button>
      </div>

      <div className={styles.grid4}>
        <MetricCard label="Total PRs" value={metrics?.totalPRs || 0} color="#8b949e" />
        <MetricCard label="To Do" value={getCount('TODO')} color="#8b949e" />
        <MetricCard
          label="In Progress"
          value={getCount('IN_PROGRESS') + getCount('IN_REVIEW')}
          color="#58a6ff"
        />
        <MetricCard label="Done" value={getCount('DONE')} color="#3fb950" />
      </div>

      <div className={styles.grid2}>
        <MetricsChart
          data={metrics?.overallStatusCounts || []}
          type="bar"
          title="PRs by Status"
        />
        <MetricsChart
          data={metrics?.overallStatusCounts || []}
          type="pie"
          title="Distribution"
        />
      </div>

      <div className={styles.boardsSection}>
        <div className={styles.boardsHeader}>
          <h2 className={styles.sectionTitle}>Boards</h2>
          <Link to="/boards" className={styles.viewAll}>
            View all
          </Link>
        </div>

        {boards && boards.length > 0 ? (
          <div className={styles.boardGrid}>
            {boards.slice(0, 6).map((board: Board) => (
              <Link
                key={board.id}
                to={`/boards/${board.id}`}
                className={styles.boardCard}
              >
                <span
                  className={styles.boardDot}
                  style={{ background: board.color || '#58a6ff' }}
                />
                <div className={styles.boardInfo}>
                  <span className={styles.boardName}>{board.name}</span>
                  {board.description && (
                    <span className={styles.boardDesc}>{board.description}</span>
                  )}
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <div className={styles.empty}>
            <p>No boards yet.</p>
            <Link to="/boards" className="btn btn-primary">
              Create Board
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
