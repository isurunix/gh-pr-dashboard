import {
    DndContext,
    DragOverlay,
    PointerSensor,
    useSensor,
    useSensors,
    type DragEndEvent,
    type DragStartEvent,
} from '@dnd-kit/core';
import { useMemo, useState } from 'react';
import { BoardStatus, type BoardPullRequest } from '../../types';
import { KanbanColumn } from './KanbanColumn';
import { PRCard } from './PRCard';

interface KanbanBoardProps {
  pullRequests: BoardPullRequest[];
  onUpdatePRStatus: (prId: number, newStatus: BoardStatus) => Promise<void>;
}

const columns = [
  { status: BoardStatus.TODO, title: 'To Do', color: 'gray' },
  { status: BoardStatus.IN_PROGRESS, title: 'In Progress', color: 'blue' },
  { status: BoardStatus.IN_REVIEW, title: 'In Review', color: 'yellow' },
  { status: BoardStatus.DONE, title: 'Done', color: 'green' },
] as const;

export function KanbanBoard({ pullRequests, onUpdatePRStatus }: KanbanBoardProps) {
  const [activePR, setActivePR] = useState<BoardPullRequest | null>(null);
  
  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8, // 8px of movement required before drag starts
      },
    })
  );

  // Group PRs by status
  const prsByStatus = useMemo(() => {
    const groups: Record<BoardStatus, BoardPullRequest[]> = {
      TODO: [],
      IN_PROGRESS: [],
      IN_REVIEW: [],
      DONE: [],
    };

    pullRequests.forEach((pr) => {
      groups[pr.boardStatus].push(pr);
    });

    // Sort by display order within each status
    Object.keys(groups).forEach((status) => {
      const statusKey = status as BoardStatus;
      groups[statusKey].sort((a, b) => a.displayOrder - b.displayOrder);
    });

    return groups;
  }, [pullRequests]);

  const handleDragStart = (event: DragStartEvent) => {
    const { active } = event;
    const pr = pullRequests.find(p => p.id.toString() === active.id);
    setActivePR(pr || null);
  };

  const handleDragOver = () => {
    // Could add visual feedback here if needed
  };

  const handleDragEnd = async (event: DragEndEvent) => {
    const { active, over } = event;
    
    setActivePR(null);

    if (!over) return;

    const prId = parseInt(active.id.toString());
    const newStatus = over.id as BoardStatus;
    
    const pr = pullRequests.find(p => p.id === prId);
    
    if (!pr || pr.boardStatus === newStatus) return;

    // Optimistic update will be handled by the parent component
    try {
      await onUpdatePRStatus(prId, newStatus);
    } catch (error) {
      console.error('Failed to update PR status:', error);
      // Error handling will show toast notification in parent
    }
  };

  return (
    <DndContext
      sensors={sensors}
      onDragStart={handleDragStart}
      onDragOver={handleDragOver}
      onDragEnd={handleDragEnd}
    >
      <div className="flex gap-4 overflow-x-auto pb-4 h-full">
        {columns.map((column) => (
          <KanbanColumn
            key={column.status}
            status={column.status}
            title={column.title}
            prs={prsByStatus[column.status]}
          />
        ))}
      </div>

      <DragOverlay>
        {activePR ? (
          <div className="rotate-3 scale-105">
            <PRCard pr={activePR} isDragging={true} />
          </div>
        ) : null}
      </DragOverlay>
    </DndContext>
  );
}
