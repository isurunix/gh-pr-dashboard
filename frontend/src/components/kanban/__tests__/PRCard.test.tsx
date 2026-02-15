/* eslint-disable @typescript-eslint/no-explicit-any */
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { BoardPullRequest } from '../../../types';
import { BoardStatus } from '../../../types';
import { PRCard } from '../PRCard';

// Mock the GitHub service
vi.mock('../../../services/githubService', () => ({
  githubService: {
    getPullRequest: vi.fn(),
  },
}));

// Mock useQuery for PR data
vi.mock('@tanstack/react-query', async () => {
  const actual = await vi.importActual('@tanstack/react-query');
  return {
    ...actual,
    useQuery: vi.fn(),
  };
});

import { useQuery } from '@tanstack/react-query';

describe('PRCard', () => {
  const mockPR: BoardPullRequest = {
    id: 1,
    boardId: 1,
    repository: 'owner/repo',
    prNumber: 123,
    boardStatus: BoardStatus.TODO,
    displayOrder: 0,
    addedAt: '2024-01-01T00:00:00Z',
  };

  const mockGitHubPR = {
    id: 123,
    number: 123,
    title: 'Test PR',
    state: 'open' as const,
    draft: false,
    html_url: 'https://github.com/owner/repo/pull/123',
    user: {
      login: 'testuser',
      avatar_url: 'https://github.com/testuser.png',
    },
    body: 'Test PR description',
    created_at: '2024-01-01T00:00:00Z',
    updated_at: '2024-01-02T00:00:00Z',
    closed_at: null,
    merged_at: null,
    labels: [
      {
        id: 1,
        name: 'bug',
        color: 'ff0000',
        description: 'Bug fix',
      },
    ],
    base: {
      ref: 'main',
      sha: 'abc123',
      repo: {
        name: 'repo',
        full_name: 'owner/repo',
      },
    },
    head: {
      ref: 'feature-branch',
      sha: 'def456',
    },
    assignees: [],
    requested_reviewers: [],
    comments: 5,
    review_comments: 3,
    commits: 10,
    additions: 100,
    deletions: 50,
    changed_files: 5,
  };

  const queryClient = new QueryClient({
    defaultOptions: {
      queries: { retry: false },
    },
  });

  const renderPRCard = (pr: BoardPullRequest, isDragging = false) => {
    return render(
      <QueryClientProvider client={queryClient}>
        <PRCard pr={pr} isDragging={isDragging} />
      </QueryClientProvider>
    );
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should render loading state', () => {
    vi.mocked(useQuery).mockReturnValue({
      data: undefined,
      isLoading: true,
      error: null,
    } as any);

    const { container } = renderPRCard(mockPR);

    expect(container.querySelector('.skeleton')).toBeInTheDocument();
  });

  it('should render error state', () => {
    vi.mocked(useQuery).mockReturnValue({
      data: undefined,
      isLoading: false,
      error: new Error('Failed to load'),
    } as any);

    const { container } = renderPRCard(mockPR);

    expect(container.textContent).toContain('Failed to load PR #123');
  });

  it('should render PR details', () => {
    vi.mocked(useQuery).mockReturnValue({
      data: mockGitHubPR,
      isLoading: false,
      error: null,
    } as any);

    const { container } = renderPRCard(mockPR);

    expect(screen.getByText('Test PR')).toBeInTheDocument();
    expect(container.textContent).toContain('owner/repo');
    expect(screen.getByText('testuser')).toBeInTheDocument();
  });

  it('should render draft badge for draft PRs', () => {
    const draftPR = { ...mockGitHubPR, draft: true };
    vi.mocked(useQuery).mockReturnValue({
      data: draftPR,
      isLoading: false,
      error: null,
    } as any);

    renderPRCard(mockPR);

    expect(screen.getByText('Draft')).toBeInTheDocument();
  });

  it('should render labels', () => {
    vi.mocked(useQuery).mockReturnValue({
      data: mockGitHubPR,
      isLoading: false,
      error: null,
    } as any);

    renderPRCard(mockPR);

    expect(screen.getByText('bug')).toBeInTheDocument();
  });

  it('should limit labels to 3', () => {
    const prWithManyLabels = {
      ...mockGitHubPR,
      labels: [
        { id: 1, name: 'label1', color: 'ff0000', description: '' },
        { id: 2, name: 'label2', color: 'ff0000', description: '' },
        { id: 3, name: 'label3', color: 'ff0000', description: '' },
        { id: 4, name: 'label4', color: 'ff0000', description: '' },
      ],
    };
    
    vi.mocked(useQuery).mockReturnValue({
      data: prWithManyLabels,
      isLoading: false,
      error: null,
    } as any);

    renderPRCard(mockPR);

    expect(screen.getByText('label1')).toBeInTheDocument();
    expect(screen.getByText('label2')).toBeInTheDocument();
    expect(screen.getByText('label3')).toBeInTheDocument();
    expect(screen.getByText('+1')).toBeInTheDocument();
  });

  it('should display comment count', () => {
    vi.mocked(useQuery).mockReturnValue({
      data: mockGitHubPR,
      isLoading: false,
      error: null,
    } as any);

    const { container } = renderPRCard(mockPR);

    // Check that comments count appears (mockGitHubPR has 5 comments)
    expect(container.textContent).toContain('5');
  });

  it('should display review comment count', () => {
    vi.mocked(useQuery).mockReturnValue({
      data: mockGitHubPR,
      isLoading: false,
      error: null,
    } as any);

    const { container } = renderPRCard(mockPR);

    // Check that review comments count appears (mockGitHubPR has 3 review comments)
    expect(container.textContent).toContain('3');
  });

  it('should apply dragging styles when isDragging is true', () => {
    vi.mocked(useQuery).mockReturnValue({
      data: mockGitHubPR,
      isLoading: false,
      error: null,
    } as any);

    const { container } = renderPRCard(mockPR, true);

    const card = container.querySelector('[data-dragging="true"]');
    expect(card).toBeInTheDocument();
  });

  it('should render branch information', () => {
    vi.mocked(useQuery).mockReturnValue({
      data: mockGitHubPR,
      isLoading: false,
      error: null,
    } as any);

    renderPRCard(mockPR);

    expect(screen.getByText('feature-branch')).toBeInTheDocument();
    expect(screen.getByText('main')).toBeInTheDocument();
  });
});
