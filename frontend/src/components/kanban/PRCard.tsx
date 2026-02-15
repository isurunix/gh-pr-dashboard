import { useQuery } from '@tanstack/react-query';
import { githubService } from '../../services/githubService';
import type { BoardPullRequest, GitHubPullRequest } from '../../types';
import styles from './PRCard.module.scss';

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
      <div className={`${styles.card} ${isDragging ? styles.dragging : ''}`}>
        <div className="skeleton" style={{ height: 14, width: '75%' }} />
        <div className="skeleton" style={{ height: 12, width: '50%', marginTop: 8 }} />
      </div>
    );
  }

  if (error) {
    return (
      <div className={`${styles.card} ${styles.cardError} ${isDragging ? styles.dragging : ''}`}>
        <span className={styles.errorText}>Failed to load PR #{pr.prNumber}</span>
        <span className={styles.repo}>{pr.repository}</span>
      </div>
    );
  }

  if (!ghPR) return null;

  return (
    <div className={`${styles.card} ${isDragging ? styles.dragging : ''}`}>
      <div className={styles.cardTop}>
        <h4 className={styles.prTitle}>{ghPR.title}</h4>
        {ghPR.draft && <span className={styles.draftBadge}>Draft</span>}
      </div>

      <div className={styles.meta}>
        <span>#{ghPR.number}</span>
        <span className={styles.separator}>&middot;</span>
        <span>{pr.repository}</span>
      </div>

      {ghPR.labels.length > 0 && (
        <div className={styles.labels}>
          {ghPR.labels.slice(0, 3).map((label) => (
            <span
              key={label.id}
              className={styles.label}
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
            <span className={styles.moreLabels}>+{ghPR.labels.length - 3}</span>
          )}
        </div>
      )}

      <div className={styles.footer}>
        <div className={styles.author}>
          <img
            src={ghPR.user.avatar_url}
            alt={ghPR.user.login}
            className={styles.authorAvatar}
          />
          <span>{ghPR.user.login}</span>
        </div>
        <div className={styles.stats}>
          {ghPR.comments > 0 && <span>{ghPR.comments} comments</span>}
        </div>
      </div>

      <div className={styles.branches}>
        <code>{ghPR.head.ref}</code>
        <span className={styles.arrow}>&rarr;</span>
        <code>{ghPR.base.ref}</code>
      </div>
    </div>
  );
}
