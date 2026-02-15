import { useDroppable } from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';
import type { BoardPullRequest, BoardStatus } from '../../types';
import { SortablePRCard } from './SortablePRCard';
import styles from './KanbanColumn.module.scss';

interface KanbanColumnProps {
  status: BoardStatus;
  title: string;
  prs: BoardPullRequest[];
}

const STATUS_COLORS: Record<string, string> = {
  TODO: '#8b949e',
  IN_PROGRESS: '#58a6ff',
  IN_REVIEW: '#d29922',
  DONE: '#3fb950',
};

export function KanbanColumn({ status, title, prs }: KanbanColumnProps) {
  const { setNodeRef, isOver } = useDroppable({ id: status });

  return (
    <div className={styles.column}>
      <div className={styles.header}>
        <div className={styles.headerLeft}>
          <span
            className={styles.statusDot}
            style={{ background: STATUS_COLORS[status] }}
          />
          <h3 className={styles.title}>{title}</h3>
          <span className={styles.count}>{prs.length}</span>
        </div>
      </div>

      <div
        ref={setNodeRef}
        className={`${styles.dropZone} ${isOver ? styles.dropZoneOver : ''}`}
      >
        <SortableContext
          items={prs.map((pr) => pr.id.toString())}
          strategy={verticalListSortingStrategy}
        >
          {prs.length === 0 ? (
            <div className={styles.emptyState}>Drop PRs here</div>
          ) : (
            prs.map((pr) => <SortablePRCard key={pr.id} pr={pr} />)
          )}
        </SortableContext>
      </div>
    </div>
  );
}
