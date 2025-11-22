import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { MetricCard } from '../components/dashboard/MetricCard';
import { MetricsChart } from '../components/dashboard/MetricsChart';
import { apiService } from '../services/apiService';
import type { Board, StatusCount } from '../types';

export default function Dashboard() {
  const { data: metrics, isLoading, error, refetch } = useQuery({
    queryKey: ['dashboard-metrics'],
    queryFn: () => apiService.getDashboardMetrics(),
  });

  const { data: boards } = useQuery({
    queryKey: ['boards'],
    queryFn: () => apiService.getAllBoards(),
  });

  if (isLoading) {
    return (
      <div className="px-4 py-6 sm:px-0">
        <h1 className="text-2xl font-bold text-gray-900 mb-6">Dashboard</h1>
        <div className="animate-pulse">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="h-32 bg-gray-200 rounded-lg"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="px-4 py-6 sm:px-0">
        <h1 className="text-2xl font-bold text-gray-900 mb-6">Dashboard</h1>
        <div className="bg-red-50 border border-red-200 rounded-lg p-6">
          <p className="text-red-600">Failed to load dashboard metrics</p>
          <button
            onClick={() => refetch()}
            className="mt-4 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  const todoCount = metrics?.overallStatusCounts.find((s: StatusCount) => s.status === 'TODO')?.count || 0;
  const inProgressCount = metrics?.overallStatusCounts.find((s: StatusCount) => s.status === 'IN_PROGRESS')?.count || 0;
  const inReviewCount = metrics?.overallStatusCounts.find((s: StatusCount) => s.status === 'IN_REVIEW')?.count || 0;
  const doneCount = metrics?.overallStatusCounts.find((s: StatusCount) => s.status === 'DONE')?.count || 0;

  return (
    <div className="px-4 py-6 sm:px-0">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
        <button
          onClick={() => refetch()}
          className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
        >
          Refresh
        </button>
      </div>

      {/* Metric Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <MetricCard
          title="Total Pull Requests"
          value={metrics?.totalPRs || 0}
          color="blue"
          subtitle="Across all boards"
          icon={
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
            </svg>
          }
        />
        
        <MetricCard
          title="To Do"
          value={todoCount}
          color="blue"
          subtitle="Not started yet"
          icon={
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
          }
        />
        
        <MetricCard
          title="In Progress"
          value={inProgressCount + inReviewCount}
          color="yellow"
          subtitle="Being worked on"
          icon={
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
            </svg>
          }
        />
        
        <MetricCard
          title="Done"
          value={doneCount}
          color="green"
          subtitle="Completed"
          icon={
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
          }
        />
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        <MetricsChart
          data={metrics?.overallStatusCounts || []}
          type="bar"
          title="Pull Requests by Status"
        />
        <MetricsChart
          data={metrics?.overallStatusCounts || []}
          type="pie"
          title="Status Distribution"
        />
      </div>

      {/* Boards Quick Links */}
      <div className="bg-white rounded-lg shadow p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-gray-900">Your Boards</h2>
          <Link
            to="/boards"
            className="text-sm text-blue-600 hover:text-blue-700 font-medium"
          >
            View All
          </Link>
        </div>
        
        {boards && boards.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {boards.slice(0, 6).map((board: Board) => (
              <Link
                key={board.id}
                to={`/boards/${board.id}`}
                className="p-4 border border-gray-200 rounded-lg hover:border-blue-500 hover:shadow-md transition-all"
              >
                <div className="flex items-center gap-3">
                  <div
                    className="w-3 h-3 rounded-full"
                    style={{ backgroundColor: board.color || '#3b82f6' }}
                  />
                  <div className="flex-1 min-w-0">
                    <h3 className="font-medium text-gray-900 truncate">{board.name}</h3>
                    {board.description && (
                      <p className="text-sm text-gray-500 truncate">{board.description}</p>
                    )}
                  </div>
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <div className="text-center py-8">
            <p className="text-gray-500 mb-4">No boards yet</p>
            <Link
              to="/boards"
              className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
            >
              Create Your First Board
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}

