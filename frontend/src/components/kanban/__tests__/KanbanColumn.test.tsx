import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import type { BoardPullRequest } from '../../../types';
import { BoardStatus } from '../../../types';
import { KanbanColumn } from '../KanbanColumn';

// Mock the @dnd-kit packages
vi.mock('@dnd-kit/core', () => ({
  useDroppable: vi.fn(() => ({
    setNodeRef: vi.fn(),
    isOver: false,
  })),
}));

vi.mock('@dnd-kit/sortable', () => ({
  SortableContext: ({ children }: any) => children,
  verticalListSortingStrategy: {},
}));

// Mock SortablePRCard component
vi.mock('../SortablePRCard', () => ({
  SortablePRCard: ({ pr }: { pr: BoardPullRequest }) => (
    <div data-testid={`pr-card-${pr.id}`}>PR #{pr.prNumber}</div>
  ),
}));

import { useDroppable } from '@dnd-kit/core';

describe('KanbanColumn', () => {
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
      boardStatus: BoardStatus.TODO,
      displayOrder: 1,
      addedAt: '2024-01-02T00:00:00Z',
    },
  ];

  it('should render column title', () => {
    render(
      <KanbanColumn status={BoardStatus.TODO} title="To Do" prs={[]} />
    );

    expect(screen.getByText('To Do')).toBeInTheDocument();
  });

  it('should render PR count', () => {
    render(
      <KanbanColumn status={BoardStatus.TODO} title="To Do" prs={mockPRs} />
    );

    expect(screen.getByText('2')).toBeInTheDocument();
  });

  it('should render all PRs', () => {
    render(
      <KanbanColumn status={BoardStatus.TODO} title="To Do" prs={mockPRs} />
    );

    expect(screen.getByTestId('pr-card-1')).toBeInTheDocument();
    expect(screen.getByTestId('pr-card-2')).toBeInTheDocument();
    expect(screen.getByText('PR #123')).toBeInTheDocument();
    expect(screen.getByText('PR #456')).toBeInTheDocument();
  });

  it('should render empty state when no PRs', () => {
    render(
      <KanbanColumn status={BoardStatus.TODO} title="To Do" prs={[]} />
    );

    expect(screen.getByText('Drop PRs here')).toBeInTheDocument();
  });

  it('should apply isOver styles when dragging over', () => {
    vi.mocked(useDroppable).mockReturnValue({
      setNodeRef: vi.fn(),
      isOver: true,
      active: null,
      over: null,
      node: { current: null },
      rect: { current: null },
    });

    const { container } = render(
      <KanbanColumn status={BoardStatus.TODO} title="To Do" prs={[]} />
    );

    const column = container.querySelector('.bg-blue-50');
    expect(column).toBeInTheDocument();
  });

  it('should have correct status color for TODO', () => {
    const { container } = render(
      <KanbanColumn status={BoardStatus.TODO} title="To Do" prs={mockPRs} />
    );

    const badge = container.querySelector('.bg-gray-100');
    expect(badge).toBeInTheDocument();
  });

  it('should have correct status color for IN_PROGRESS', () => {
    const { container } = render(
      <KanbanColumn
        status={BoardStatus.IN_PROGRESS}
        title="In Progress"
        prs={[]}
      />
    );

    const badge = container.querySelector('.bg-blue-100');
    expect(badge).toBeInTheDocument();
  });

  it('should have correct status color for IN_REVIEW', () => {
    const { container } = render(
      <KanbanColumn status={BoardStatus.IN_REVIEW} title="In Review" prs={[]} />
    );

    const badge = container.querySelector('.bg-yellow-100');
    expect(badge).toBeInTheDocument();
  });

  it('should have correct status color for DONE', () => {
    const { container } = render(
      <KanbanColumn status={BoardStatus.DONE} title="Done" prs={[]} />
    );

    const badge = container.querySelector('.bg-green-100');
    expect(badge).toBeInTheDocument();
  });

  it('should render Add PR button', () => {
    render(
      <KanbanColumn status={BoardStatus.TODO} title="To Do" prs={[]} />
    );

    expect(screen.getByText('Add PR')).toBeInTheDocument();
  });
});
