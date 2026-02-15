import { useQuery } from '@tanstack/react-query';
import { githubService } from '../../services/githubService';
import type { BoardPullRequest, GitHubPullRequest } from '../../types';

interface PRCardProps {
  pr: BoardPullRequest;
  isDragging?: boolean;
}

export function PRCard({ pr, isDragging }: PRCardProps) {
  const { data: ghPR, isLoading, error } = useQuery<GitHubPullRequest>({
    queryKey: ['pullRequest', pr.repository, pr.prNumber],
    queryFn: () => {
      const [owner, repo] = pr.repository.split('/');
      return githubService.getPullRequest(owner, repo, pr.prNumber);
    },
    staleTime: 5 * 60 * 1000,
  });

  if (isLoading) {
    return (
      <div className={`card bg-base-100 p-3 ${isDragging ? 'opacity-50' : ''}`} data-dragging={isDragging}>
        <div className="skeleton h-3.5 w-3/4" />
        <div className="skeleton h-3 w-1/2 mt-2" />
      </div>
    );
  }

  if (error) {
    return (
      <div className={`card bg-base-100 border-error/30 border p-3 ${isDragging ? 'opacity-50' : ''}`} data-dragging={isDragging}>
        <span className="text-error text-xs">Failed to load PR #{pr.prNumber}</span>
        <span className="text-base-content/50 text-xs">{pr.repository}</span>
      </div>
    );
  }

  if (!ghPR) return null;

  return (
    <div className={`card bg-base-100 p-3 gap-1.5 ${isDragging ? 'opacity-50' : ''}`} data-dragging={isDragging}>
      <div className="flex items-start justify-between gap-2">
        <h4 className="text-sm font-medium leading-snug">{ghPR.title}</h4>
        {ghPR.draft && (
          <span className="badge badge-sm badge-outline shrink-0">Draft</span>
        )}
      </div>

      <div className="flex items-center gap-1 text-xs text-base-content/50">
        <span>#{ghPR.number}</span>
        <span>&middot;</span>
        <span>{pr.repository}</span>
      </div>

      {ghPR.labels.length > 0 && (
        <div className="flex flex-wrap gap-1">
          {ghPR.labels.slice(0, 3).map((label) => (
            <span
              key={label.id}
              className="badge badge-xs border"
              style={{
                background: `#${label.color}18`,
                color: `#${label.color}`,
                borderColor: `#${label.color}30`,
              }}
            >
              {label.name}
            </span>
          ))}
          {ghPR.labels.length > 3 && (
            <span className="text-xs text-base-content/40">+{ghPR.labels.length - 3}</span>
          )}
        </div>
      )}

      <div className="flex items-center justify-between text-xs text-base-content/50">
        <div className="flex items-center gap-1.5">
          <div className="avatar">
            <div className="w-4 rounded-full">
              <img src={ghPR.user.avatar_url} alt={ghPR.user.login} />
            </div>
          </div>
          <span>{ghPR.user.login}</span>
        </div>
        <div>
          {ghPR.comments > 0 && <span>{ghPR.comments} comments</span>}
        </div>
      </div>

      <div className="flex items-center gap-1 text-xs text-base-content/40">
        <code className="bg-base-200 px-1 rounded text-xs">{ghPR.head.ref}</code>
        <span>&rarr;</span>
        <code className="bg-base-200 px-1 rounded text-xs">{ghPR.base.ref}</code>
      </div>
    </div>
  );
}
