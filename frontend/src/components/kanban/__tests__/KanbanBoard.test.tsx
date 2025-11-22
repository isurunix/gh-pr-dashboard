import { render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { BoardPullRequest } from '../../../types';
import { BoardStatus } from '../../../types';
import { KanbanBoard } from '../KanbanBoard';

// Mock the @dnd-kit packages
vi.mock('@dnd-kit/core', () => ({
  DndContext: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
  DragOverlay: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
  PointerSensor: vi.fn(),
  useSensor: vi.fn(),
  useSensors: vi.fn(() => []),
}));

// Mock KanbanColumn component
vi.mock('../KanbanColumn', () => ({
  KanbanColumn: ({ title, prs, status }: { title: string; prs: BoardPullRequest[]; status: string }) => (
    <div data-testid={`column-${status}`}>
      <h3>{title}</h3>
      <div data-testid={`pr-count-${status}`}>{prs.length} PRs</div>
      {prs.map((pr) => (
        <div key={pr.id} data-testid={`pr-${pr.id}`}>
          PR #{pr.prNumber}
        </div>
      ))}
    </div>
  ),
}));

// Mock PRCard component
vi.mock('../PRCard', () => ({
  PRCard: ({ pr }: { pr: BoardPullRequest }) => (
    <div data-testid={`pr-card-${pr.id}`}>PR #{pr.prNumber}</div>
  ),
}));

describe('KanbanBoard', () => {
  const mockPRs: BoardPullRequest[] = [
    {
      id: 1,
      boardId: 1,
      repository: 'owner/repo1',
      prNumber: 123,
      boardStatus: BoardStatus.TODO,
      displayOrder: 0,
      addedAt: '2024-01-01T00:00:00Z',
    },
    {
      id: 2,
      boardId: 1,
      repository: 'owner/repo2',
      prNumber: 456,
      boardStatus: BoardStatus.IN_PROGRESS,
      displayOrder: 0,
      addedAt: '2024-01-02T00:00:00Z',
    },
    {
      id: 3,
      boardId: 1,
      repository: 'owner/repo3',
      prNumber: 789,
      boardStatus: BoardStatus.IN_REVIEW,
      displayOrder: 0,
      addedAt: '2024-01-03T00:00:00Z',
    },
    {
      id: 4,
      boardId: 1,
      repository: 'owner/repo4',
      prNumber: 101,
      boardStatus: BoardStatus.DONE,
      displayOrder: 0,
      addedAt: '2024-01-04T00:00:00Z',
    },
  ];

  const mockOnUpdatePRStatus = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should render all four columns', () => {
    render(
      <KanbanBoard
        pullRequests={mockPRs}
        onUpdatePRStatus={mockOnUpdatePRStatus}
      />
    );

    expect(screen.getByTestId('column-TODO')).toBeInTheDocument();
    expect(screen.getByTestId('column-IN_PROGRESS')).toBeInTheDocument();
    expect(screen.getByTestId('column-IN_REVIEW')).toBeInTheDocument();
    expect(screen.getByTestId('column-DONE')).toBeInTheDocument();
  });

  it('should render column titles', () => {
    render(
      <KanbanBoard
        pullRequests={mockPRs}
        onUpdatePRStatus={mockOnUpdatePRStatus}
      />
    );

    expect(screen.getByText('To Do')).toBeInTheDocument();
    expect(screen.getByText('In Progress')).toBeInTheDocument();
    expect(screen.getByText('In Review')).toBeInTheDocument();
    expect(screen.getByText('Done')).toBeInTheDocument();
  });

  it('should distribute PRs to correct columns', () => {
    render(
      <KanbanBoard
        pullRequests={mockPRs}
        onUpdatePRStatus={mockOnUpdatePRStatus}
      />
    );

    expect(screen.getByTestId('pr-count-TODO')).toHaveTextContent('1 PRs');
    expect(screen.getByTestId('pr-count-IN_PROGRESS')).toHaveTextContent('1 PRs');
    expect(screen.getByTestId('pr-count-IN_REVIEW')).toHaveTextContent('1 PRs');
    expect(screen.getByTestId('pr-count-DONE')).toHaveTextContent('1 PRs');
  });

  it('should render each PR in its column', () => {
    render(
      <KanbanBoard
        pullRequests={mockPRs}
        onUpdatePRStatus={mockOnUpdatePRStatus}
      />
    );

    expect(screen.getByTestId('pr-1')).toBeInTheDocument();
    expect(screen.getByTestId('pr-2')).toBeInTheDocument();
    expect(screen.getByTestId('pr-3')).toBeInTheDocument();
    expect(screen.getByTestId('pr-4')).toBeInTheDocument();
  });

  it('should handle empty PR list', () => {
    render(
      <KanbanBoard pullRequests={[]} onUpdatePRStatus={mockOnUpdatePRStatus} />
    );

    expect(screen.getByTestId('pr-count-TODO')).toHaveTextContent('0 PRs');
    expect(screen.getByTestId('pr-count-IN_PROGRESS')).toHaveTextContent('0 PRs');
    expect(screen.getByTestId('pr-count-IN_REVIEW')).toHaveTextContent('0 PRs');
    expect(screen.getByTestId('pr-count-DONE')).toHaveTextContent('0 PRs');
  });

  it('should sort PRs by displayOrder within columns', () => {
    const prsWithOrder: BoardPullRequest[] = [
      {
        id: 1,
        boardId: 1,
        repository: 'owner/repo1',
        prNumber: 111,
        boardStatus: BoardStatus.TODO,
        displayOrder: 2,
        addedAt: '2024-01-01T00:00:00Z',
      },
      {
        id: 2,
        boardId: 1,
        repository: 'owner/repo2',
        prNumber: 222,
        boardStatus: BoardStatus.TODO,
        displayOrder: 0,
        addedAt: '2024-01-02T00:00:00Z',
      },
      {
        id: 3,
        boardId: 1,
        repository: 'owner/repo3',
        prNumber: 333,
        boardStatus: BoardStatus.TODO,
        displayOrder: 1,
        addedAt: '2024-01-03T00:00:00Z',
      },
    ];

    render(
      <KanbanBoard
        pullRequests={prsWithOrder}
        onUpdatePRStatus={mockOnUpdatePRStatus}
      />
    );

    const todoColumn = screen.getByTestId('column-TODO');
    // Get only PR elements, excluding pr-count
    const prs = Array.from(todoColumn.querySelectorAll('[data-testid^="pr-"]')).filter(
      el => el.getAttribute('data-testid')?.startsWith('pr-') && !el.getAttribute('data-testid')?.includes('count')
    );

    // Should be ordered by displayOrder: id 2 (order 0), id 3 (order 1), id 1 (order 2)
    expect(prs[0]).toHaveAttribute('data-testid', 'pr-2');
    expect(prs[1]).toHaveAttribute('data-testid', 'pr-3');
    expect(prs[2]).toHaveAttribute('data-testid', 'pr-1');
  });

  it('should group multiple PRs in same column', () => {
    const multipleInProgress: BoardPullRequest[] = [
      {
        id: 1,
        boardId: 1,
        repository: 'owner/repo1',
        prNumber: 111,
        boardStatus: BoardStatus.IN_PROGRESS,
        displayOrder: 0,
        addedAt: '2024-01-01T00:00:00Z',
      },
      {
        id: 2,
        boardId: 1,
        repository: 'owner/repo2',
        prNumber: 222,
        boardStatus: BoardStatus.IN_PROGRESS,
        displayOrder: 1,
        addedAt: '2024-01-02T00:00:00Z',
      },
      {
        id: 3,
        boardId: 1,
        repository: 'owner/repo3',
        prNumber: 333,
        boardStatus: BoardStatus.IN_PROGRESS,
        displayOrder: 2,
        addedAt: '2024-01-03T00:00:00Z',
      },
    ];

    render(
      <KanbanBoard
        pullRequests={multipleInProgress}
        onUpdatePRStatus={mockOnUpdatePRStatus}
      />
    );

    expect(screen.getByTestId('pr-count-IN_PROGRESS')).toHaveTextContent('3 PRs');
    expect(screen.getByTestId('pr-1')).toBeInTheDocument();
    expect(screen.getByTestId('pr-2')).toBeInTheDocument();
    expect(screen.getByTestId('pr-3')).toBeInTheDocument();
  });
});
