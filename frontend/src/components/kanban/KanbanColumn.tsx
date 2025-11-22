import { useDroppable } from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';
import type { BoardPullRequest, BoardStatus } from '../../types';
import { SortablePRCard } from './SortablePRCard';

interface KanbanColumnProps {
  status: BoardStatus;
  title: string;
  prs: BoardPullRequest[];
}

const statusColors = {
  TODO: 'bg-gray-100 text-gray-800',
  IN_PROGRESS: 'bg-blue-100 text-blue-800',
  IN_REVIEW: 'bg-yellow-100 text-yellow-800',
  DONE: 'bg-green-100 text-green-800',
};

export function KanbanColumn({ status, title, prs }: KanbanColumnProps) {
  const { setNodeRef, isOver } = useDroppable({
    id: status,
  });

  return (
    <div className="flex flex-col bg-gray-50 rounded-lg p-4 min-w-[320px] h-full">
      {/* Column Header */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <h3 className="text-sm font-semibold text-gray-900">{title}</h3>
          <span className={`px-2 py-0.5 text-xs font-medium rounded-full ${statusColors[status]}`}>
            {prs.length}
          </span>
        </div>
        <button
          className="text-gray-400 hover:text-gray-600 transition-colors"
          aria-label="Column menu"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 5v.01M12 12v.01M12 19v.01M12 6a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2z" />
          </svg>
        </button>
      </div>

      {/* Drop Zone */}
      <div
        ref={setNodeRef}
        className={
          isOver 
            ? 'flex-1 space-y-3 min-h-[200px] transition-colors bg-blue-50 ring-2 ring-blue-300 rounded-lg'
            : 'flex-1 space-y-3 min-h-[200px] transition-colors'
        }
      >
        <SortableContext items={prs.map(pr => pr.id.toString())} strategy={verticalListSortingStrategy}>
          {prs.length === 0 ? (
            <div className="flex items-center justify-center h-32 text-gray-400 text-sm">
              Drop PRs here
            </div>
          ) : (
            prs.map((pr) => (
              <SortablePRCard key={pr.id} pr={pr} />
            ))
          )}
        </SortableContext>
      </div>

      {/* Add PR Button */}
      <button className="mt-4 w-full py-2 text-sm text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors flex items-center justify-center gap-2">
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
        </svg>
        Add PR
      </button>
    </div>
  );
}
