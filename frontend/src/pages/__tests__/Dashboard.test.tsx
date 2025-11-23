import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, waitFor } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import { apiService } from '../../services/apiService';
import Dashboard from '../Dashboard';

vi.mock('../../services/apiService', () => ({
  apiService: {
    getDashboardMetrics: vi.fn(),
    getAllBoards: vi.fn(),
  },
}));

const mockDashboardMetrics = {
  totalPRs: 38,
  totalBoards: 3,
  overallStatusCounts: [
    { status: 'TODO', count: 10 },
    { status: 'IN_PROGRESS', count: 5 },
    { status: 'IN_REVIEW', count: 8 },
    { status: 'DONE', count: 15 },
  ],
  boardMetrics: [],
};

const mockBoards = [
  {
    id: 1,
    name: 'Sprint Board',
    description: 'Current sprint',
    color: '#3B82F6',
    position: 0,
    createdAt: '2025-01-01T00:00:00Z',
    updatedAt: '2025-01-01T00:00:00Z',
    pullRequestCount: 15,
  },
];

function renderDashboard() {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: { retry: false },
    },
  });

  return render(
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <Dashboard />
      </BrowserRouter>
    </QueryClientProvider>
  );
}

describe('Dashboard', () => {
  it('renders dashboard title', () => {
    vi.mocked(apiService.getDashboardMetrics).mockResolvedValue(mockDashboardMetrics);
    vi.mocked(apiService.getAllBoards).mockResolvedValue(mockBoards);

    renderDashboard();

    expect(screen.getByText('Dashboard')).toBeInTheDocument();
  });

  it('has refresh button', async () => {
    vi.mocked(apiService.getDashboardMetrics).mockResolvedValue(mockDashboardMetrics);
    vi.mocked(apiService.getAllBoards).mockResolvedValue(mockBoards);

    renderDashboard();

    await waitFor(() => {
      expect(screen.getByText('Refresh')).toBeInTheDocument();
    });
  });
});
