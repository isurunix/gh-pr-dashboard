import { useQuery } from '@tanstack/react-query';
import { queryKeys } from '../lib/queryClient';
import { githubService } from '../services/githubService';

export function useGitHubUser() {
  return useQuery({
    queryKey: queryKeys.githubUser,
    queryFn: () => githubService.getCurrentUser(),
    enabled: githubService.hasToken(),
  });
}

export function useGitHubPullRequest(owner: string, repo: string, prNumber: number) {
  return useQuery({
    queryKey: queryKeys.githubPR(owner, repo, prNumber),
    queryFn: () => githubService.getPullRequest(owner, repo, prNumber),
    enabled: !!owner && !!repo && !!prNumber && githubService.hasToken(),
  });
}
