import { useDroppable } from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';
import type { BoardPullRequest, BoardStatus } from '../../types';
import { SortablePRCard } from './SortablePRCard';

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
    <div className="w-72 shrink-0 flex flex-col">
      <div className="flex items-center gap-2 mb-3">
        <span
          className="w-2.5 h-2.5 rounded-full"
          data-testid="status-dot"
          style={{ background: STATUS_COLORS[status] }}
        />
        <h3 className="text-sm font-semibold">{title}</h3>
        <span className="badge badge-sm badge-ghost">{prs.length}</span>
      </div>

      <div
        ref={setNodeRef}
        className={`flex-1 flex flex-col gap-2 p-2 rounded-lg min-h-32 transition-colors ${
          isOver ? 'bg-primary/10 border-2 border-dashed border-primary/30' : 'bg-base-200'
        }`}
        data-over={isOver}
      >
        <SortableContext
          items={prs.map((pr) => pr.id.toString())}
          strategy={verticalListSortingStrategy}
        >
          {prs.length === 0 ? (
            <div className="flex-1 flex items-center justify-center text-sm text-base-content/30">
              Drop PRs here
            </div>
          ) : (
            prs.map((pr) => <SortablePRCard key={pr.id} pr={pr} />)
          )}
        </SortableContext>
      </div>
    </div>
  );
}
