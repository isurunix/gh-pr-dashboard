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
import styles from './KanbanBoard.module.scss';

interface KanbanBoardProps {
  pullRequests: BoardPullRequest[];
  onUpdatePRStatus: (prId: number, newStatus: BoardStatus) => Promise<void>;
}

const columns = [
  { status: BoardStatus.TODO, title: 'To Do' },
  { status: BoardStatus.IN_PROGRESS, title: 'In Progress' },
  { status: BoardStatus.IN_REVIEW, title: 'In Review' },
  { status: BoardStatus.DONE, title: 'Done' },
] as const;

export function KanbanBoard({ pullRequests, onUpdatePRStatus }: KanbanBoardProps) {
  const [activePR, setActivePR] = useState<BoardPullRequest | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: { distance: 8 },
    })
  );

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
    Object.keys(groups).forEach((status) => {
      groups[status as BoardStatus].sort((a, b) => a.displayOrder - b.displayOrder);
    });
    return groups;
  }, [pullRequests]);

  const handleDragStart = (event: DragStartEvent) => {
    const pr = pullRequests.find((p) => p.id.toString() === event.active.id);
    setActivePR(pr || null);
  };

  const handleDragEnd = async (event: DragEndEvent) => {
    const { active, over } = event;
    setActivePR(null);
    if (!over) return;
    const prId = parseInt(active.id.toString());
    const newStatus = over.id as BoardStatus;
    const pr = pullRequests.find((p) => p.id === prId);
    if (!pr || pr.boardStatus === newStatus) return;
    try {
      await onUpdatePRStatus(prId, newStatus);
    } catch (error) {
      console.error('Failed to update PR status:', error);
    }
  };

  return (
    <DndContext
      sensors={sensors}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
    >
      <div className={styles.board}>
        {columns.map((col) => (
          <KanbanColumn
            key={col.status}
            status={col.status}
            title={col.title}
            prs={prsByStatus[col.status]}
          />
        ))}
      </div>

      <DragOverlay>
        {activePR ? (
          <div className={styles.dragOverlay}>
            <PRCard pr={activePR} isDragging />
          </div>
        ) : null}
      </DragOverlay>
    </DndContext>
  );
}
