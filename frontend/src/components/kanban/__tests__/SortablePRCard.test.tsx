/* eslint-disable @typescript-eslint/no-explicit-any */
import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import type { BoardPullRequest } from '../../../types';
import { BoardStatus } from '../../../types';
import { SortablePRCard } from '../SortablePRCard';

// Mock @dnd-kit/sortable
vi.mock('@dnd-kit/sortable', () => ({
  useSortable: vi.fn(() => ({
    attributes: {},
    listeners: {},
    setNodeRef: vi.fn(),
    transform: null,
    transition: null,
    isDragging: false,
  })),
}));

// Mock PRCard component
vi.mock('../PRCard', () => ({
  PRCard: ({ pr, isDragging }: { pr: BoardPullRequest; isDragging: boolean }) => (
    <div data-testid={`pr-card-${pr.id}`} data-dragging={isDragging}>
      PR #{pr.prNumber}
    </div>
  ),
}));

import { useSortable } from '@dnd-kit/sortable';

describe('SortablePRCard', () => {
  const mockPR: BoardPullRequest = {
    id: 1,
    boardId: 1,
    repository: 'owner/repo',
    prNumber: 123,
    boardStatus: BoardStatus.TODO,
    displayOrder: 0,
    addedAt: '2024-01-01T00:00:00Z',
  };

  it('should render PRCard with correct props', () => {
    render(<SortablePRCard pr={mockPR} />);

    expect(screen.getByTestId('pr-card-1')).toBeInTheDocument();
    expect(screen.getByText('PR #123')).toBeInTheDocument();
  });

  it('should pass isDragging false when not dragging', () => {
    vi.mocked(useSortable).mockReturnValue({
      attributes: {},
      listeners: {},
      setNodeRef: vi.fn(),
      transform: null,
      transition: null,
      isDragging: false,
      active: null,
      activeIndex: -1,
      index: 0,
      newIndex: -1,
      node: { current: null },
      over: null,
      overIndex: -1,
      rect: null,
      setActivatorNodeRef: vi.fn(),
      setDroppableNodeRef: vi.fn(),
      isSorting: false,
      isOver: false,
    } as any);

    render(<SortablePRCard pr={mockPR} />);

    const card = screen.getByTestId('pr-card-1');
    expect(card).toHaveAttribute('data-dragging', 'false');
  });

  it('should pass isDragging true when dragging', () => {
    vi.mocked(useSortable).mockReturnValue({
      attributes: {},
      listeners: {},
      setNodeRef: vi.fn(),
      transform: null,
      transition: null,
      isDragging: true,
      active: null,
      activeIndex: 0,
      index: 0,
      newIndex: -1,
      node: { current: null },
      over: null,
      overIndex: -1,
      rect: null,
      setActivatorNodeRef: vi.fn(),
      setDroppableNodeRef: vi.fn(),
      isSorting: true,
      isOver: false,
    } as any);

    render(<SortablePRCard pr={mockPR} />);

    const card = screen.getByTestId('pr-card-1');
    expect(card).toHaveAttribute('data-dragging', 'true');
  });

  it('should apply transform styles when dragging', () => {
    vi.mocked(useSortable).mockReturnValue({
      attributes: {},
      listeners: {},
      setNodeRef: vi.fn(),
      transform: { x: 10, y: 20, scaleX: 1, scaleY: 1 },
      transition: 'transform 200ms ease',
      isDragging: true,
      active: null,
      activeIndex: 0,
      index: 0,
      newIndex: -1,
      node: { current: null },
      over: null,
      overIndex: -1,
      rect: null,
      setActivatorNodeRef: vi.fn(),
      setDroppableNodeRef: vi.fn(),
      isSorting: true,
      isOver: false,
    } as any);

    const { container } = render(<SortablePRCard pr={mockPR} />);

    const wrapper = container.firstChild as HTMLElement;
    expect(wrapper).toHaveStyle({
      transition: 'transform 200ms ease',
    });
  });
});
