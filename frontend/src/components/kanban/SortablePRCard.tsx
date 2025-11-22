import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import type { BoardPullRequest } from '../../types';
import { PRCard } from './PRCard';

interface SortablePRCardProps {
  pr: BoardPullRequest;
}

export function SortablePRCard({ pr }: SortablePRCardProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: pr.id.toString() });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
    >
      <PRCard pr={pr} isDragging={isDragging} />
    </div>
  );
}
