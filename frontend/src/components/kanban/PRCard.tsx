import { useQuery } from '@tanstack/react-query';
import { githubService } from '../../services/githubService';
import type { BoardPullRequest, GitHubPullRequest } from '../../types';

interface PRCardProps {
  pr: BoardPullRequest;
  isDragging?: boolean;
}

export function PRCard({ pr, isDragging }: PRCardProps) {
  const { data: githubPR, isLoading, error } = useQuery<GitHubPullRequest>({
    queryKey: ['pullRequest', pr.repository, pr.prNumber],
    queryFn: () => {
      const [owner, repo] = pr.repository.split('/');
      return githubService.getPullRequest(owner, repo, pr.prNumber);
    },
    staleTime: 5 * 60 * 1000, // 5 minutes
  });

  if (isLoading) {
    return (
      <div className={`bg-white rounded-lg shadow p-4 mb-3 ${isDragging ? 'opacity-50' : ''}`}>
        <div className="animate-pulse">
          <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
          <div className="h-3 bg-gray-200 rounded w-1/2"></div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className={`bg-red-50 border border-red-200 rounded-lg p-4 mb-3 ${isDragging ? 'opacity-50' : ''}`}>
        <p className="text-xs text-red-600">Failed to load PR #{pr.prNumber}</p>
        <p className="text-xs text-gray-600 mt-1">{pr.repository}</p>
      </div>
    );
  }

  if (!githubPR) {
    return null;
  }

  return (
    <div 
      className={`bg-white rounded-lg shadow hover:shadow-md transition-shadow p-4 mb-3 cursor-move ${
        isDragging ? 'opacity-50 rotate-2' : ''
      }`}
    >
      {/* PR Header */}
      <div className="flex items-start justify-between mb-2">
        <div className="flex-1">
          <h3 className="text-sm font-medium text-gray-900 line-clamp-2">
            {githubPR.title}
          </h3>
          <p className="text-xs text-gray-500 mt-1">
            #{githubPR.number} • {pr.repository}
          </p>
        </div>
        {githubPR.draft && (
          <span className="ml-2 px-2 py-0.5 text-xs font-medium bg-gray-100 text-gray-700 rounded">
            Draft
          </span>
        )}
      </div>

      {/* Labels */}
      {githubPR.labels.length > 0 && (
        <div className="flex flex-wrap gap-1 mb-2">
          {githubPR.labels.slice(0, 3).map((label) => {
            const bgColor = `#${label.color}20`;
            const textColor = `#${label.color}`;
            return (
              <span
                key={label.id}
                className="px-2 py-0.5 text-xs rounded"
                style={{
                  backgroundColor: bgColor,
                  color: textColor,
                }}
              >
                {label.name}
              </span>
            );
          })}
          {githubPR.labels.length > 3 && (
            <span className="px-2 py-0.5 text-xs text-gray-500">
              +{githubPR.labels.length - 3}
            </span>
          )}
        </div>
      )}

      {/* Author & Stats */}
      <div className="flex items-center justify-between mt-3 pt-3 border-t border-gray-100">
        <div className="flex items-center">
          <img
            src={githubPR.user.avatar_url}
            alt={githubPR.user.login}
            className="w-5 h-5 rounded-full"
          />
          <span className="ml-1.5 text-xs text-gray-600">{githubPR.user.login}</span>
        </div>
        <div className="flex items-center gap-3 text-xs text-gray-500">
          {githubPR.comments > 0 && (
            <span className="flex items-center gap-1">
              💬 {githubPR.comments}
            </span>
          )}
          {githubPR.review_comments > 0 && (
            <span className="flex items-center gap-1">
              👁️ {githubPR.review_comments}
            </span>
          )}
        </div>
      </div>

      {/* Base Branch */}
      <div className="mt-2 pt-2 border-t border-gray-100">
        <p className="text-xs text-gray-500">
          <span className="font-medium">{githubPR.head.ref}</span>
          {' → '}
          <span className="font-medium">{githubPR.base.ref}</span>
        </p>
      </div>
    </div>
  );
}
