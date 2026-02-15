import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { MetricCard } from '../components/dashboard/MetricCard';
import { MetricsChart } from '../components/dashboard/MetricsChart';
import { apiService } from '../services/apiService';
import type { Board, StatusCount } from '../types';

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
      <div className="flex flex-col gap-5">
        <h1 className="text-xl font-semibold">Dashboard</h1>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="skeleton h-24 rounded-lg" />
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col gap-5">
        <h1 className="text-xl font-semibold">Dashboard</h1>
        <div role="alert" className="alert alert-error">
          <span>Failed to load metrics.</span>
          <button className="btn btn-ghost btn-sm" onClick={() => refetch()}>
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
    <div className="flex flex-col gap-5">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold">Dashboard</h1>
        <button className="btn btn-ghost btn-sm" onClick={() => refetch()}>
          Refresh
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard label="Total PRs" value={metrics?.totalPRs || 0} color="neutral" />
        <MetricCard label="To Do" value={getCount('TODO')} color="neutral" />
        <MetricCard
          label="In Progress"
          value={getCount('IN_PROGRESS') + getCount('IN_REVIEW')}
          color="info"
        />
        <MetricCard label="Done" value={getCount('DONE')} color="success" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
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

      <div className="card bg-base-200">
        <div className="card-body">
          <div className="flex items-center justify-between mb-2">
            <h2 className="card-title text-base">Boards</h2>
            <Link to="/boards" className="link link-primary text-sm">
              View all
            </Link>
          </div>

          {boards && boards.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {boards.slice(0, 6).map((board: Board) => (
                <Link
                  key={board.id}
                  to={`/boards/${board.id}`}
                  className="flex items-start gap-3 p-3 rounded-lg border border-base-300 hover:border-base-content/20 transition-colors no-underline"
                >
                  <span
                    className="w-2.5 h-2.5 rounded-full shrink-0 mt-1"
                    style={{ background: board.color || '#58a6ff' }}
                  />
                  <div className="min-w-0">
                    <span className="text-sm font-medium block truncate">
                      {board.name}
                    </span>
                    {board.description && (
                      <span className="text-xs text-base-content/50 block truncate">
                        {board.description}
                      </span>
                    )}
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <div className="text-center py-8 text-base-content/50 text-sm">
              <p className="mb-4">No boards yet.</p>
              <Link to="/boards" className="btn btn-primary btn-sm">
                Create Board
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
