import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { useAuthStore } from '../../store/authStore';
import Settings from '../Settings';

vi.mock('../../services/apiService', () => ({
  apiService: {
    exportAllBoards: vi.fn(),
  },
}));
vi.mock('../../store/authStore');

function renderSettings() {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: { retry: false },
    },
  });

  return render(
    <QueryClientProvider client={queryClient}>
      <Settings />
    </QueryClientProvider>
  );
}

describe('Settings', () => {
  const mockSetToken = vi.fn();
  const mockClearToken = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(useAuthStore).mockReturnValue({
      token: 'ghp_test123456',
      setToken: mockSetToken,
      clearToken: mockClearToken,
      isAuthenticated: true,
    });
  });

  it('renders settings page', () => {
    renderSettings();

    expect(screen.getByText('Settings')).toBeInTheDocument();
    expect(screen.getByText('GitHub Token')).toBeInTheDocument();
    expect(screen.getByText('Data Management')).toBeInTheDocument();
    expect(screen.getByText('About')).toBeInTheDocument();
  });

  it('shows current token', () => {
    renderSettings();

    const tokenInputs = screen.getAllByDisplayValue('ghp_test123456');
    expect(tokenInputs.length).toBeGreaterThan(0);
  });

  it('has show/hide button for token', () => {
    renderSettings();

    expect(screen.getByText('Show')).toBeInTheDocument();
  });

  it('has update token button', () => {
    renderSettings();

    expect(screen.getByText('Update')).toBeInTheDocument();
  });

  it('has clear token button', () => {
    renderSettings();

    expect(screen.getByText('Clear Token & Logout')).toBeInTheDocument();
  });

  it('has export button', () => {
    renderSettings();

    expect(screen.getByText('Export All')).toBeInTheDocument();
  });

  it('has import button', () => {
    renderSettings();

    expect(screen.getByRole('button', { name: 'Import' })).toBeInTheDocument();
  });

  it('displays app version', () => {
    renderSettings();

    expect(screen.getByText('Version')).toBeInTheDocument();
    expect(screen.getByText('1.0.0')).toBeInTheDocument();
  });

  it('displays API rate limit info', () => {
    renderSettings();

    expect(screen.getByText('API Rate Limit')).toBeInTheDocument();
  });

  it('shows authenticated limit', () => {
    renderSettings();

    expect(screen.getByText('Authenticated limit')).toBeInTheDocument();
    expect(screen.getByText('5,000 req/hour')).toBeInTheDocument();
  });
});
