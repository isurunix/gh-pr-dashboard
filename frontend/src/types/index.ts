// GitHub API Types
export interface GitHubUser {
  login: string;
  id: number;
  avatar_url: string;
  name: string | null;
  email: string | null;
  bio: string | null;
  public_repos: number;
  followers: number;
  following: number;
  created_at: string;
}

export interface GitHubRepository {
  id: number;
  name: string;
  full_name: string;
  owner: {
    login: string;
    avatar_url: string;
  };
  description: string | null;
  private: boolean;
  html_url: string;
  default_branch: string;
  language: string | null;
  stargazers_count: number;
  forks_count: number;
  open_issues_count: number;
  created_at: string;
  updated_at: string;
}

export interface GitHubLabel {
  id: number;
  name: string;
  color: string;
  description: string | null;
}

export interface GitHubPullRequest {
  id: number;
  number: number;
  title: string;
  state: 'open' | 'closed';
  draft: boolean;
  html_url: string;
  user: {
    login: string;
    avatar_url: string;
  };
  body: string | null;
  created_at: string;
  updated_at: string;
  closed_at: string | null;
  merged_at: string | null;
  labels: GitHubLabel[];
  base: {
    ref: string;
    sha: string;
    repo: {
      name: string;
      full_name: string;
    };
  };
  head: {
    ref: string;
    sha: string;
  };
  assignees: Array<{
    login: string;
    avatar_url: string;
  }>;
  requested_reviewers: Array<{
    login: string;
    avatar_url: string;
  }>;
  comments: number;
  review_comments: number;
  commits: number;
  additions: number;
  deletions: number;
  changed_files: number;
}

export interface GitHubSearchResponse<T> {
  total_count: number;
  incomplete_results: boolean;
  items: T[];
}

export interface RateLimitInfo {
  limit: number;
  remaining: number;
  reset: number;
  used: number;
}

// Backend API Types
export const BoardStatus = {
  TODO: 'TODO',
  IN_PROGRESS: 'IN_PROGRESS',
  IN_REVIEW: 'IN_REVIEW',
  DONE: 'DONE',
} as const;

export type BoardStatus = typeof BoardStatus[keyof typeof BoardStatus];

export interface Board {
  id: number;
  name: string;
  description: string | null;
  position: number;
  color: string | null;
  createdAt: string;
  updatedAt: string;
  version?: number;
}

export interface BoardPullRequest {
  id: number;
  boardId: number;
  repository: string;
  prNumber: number;
  boardStatus: BoardStatus;
  displayOrder: number;
  addedAt: string;
}

export interface CreateBoardRequest {
  name: string;
  description?: string;
  position?: number;
  color?: string;
}

export interface UpdateBoardRequest {
  name?: string;
  description?: string;
  position?: number;
  color?: string;
}

export interface AddPRRequest {
  repository: string;
  prNumber: number;
  boardStatus?: BoardStatus;
}

export interface UpdatePRStatusRequest {
  boardStatus: BoardStatus;
}

export interface StatusCount {
  status: string;
  count: number;
}

export interface BoardMetrics {
  boardId: number;
  boardName: string;
  totalPRs: number;
  statusCounts: StatusCount[];
  completionPercentage: number;
}

export interface DashboardMetrics {
  totalPRs: number;
  totalBoards: number;
  overallStatusCounts: StatusCount[];
  boardMetrics: BoardMetrics[];
}

export interface ExportedPullRequest {
  repository: string;
  prNumber: number;
  boardStatus: string;
  displayOrder: number;
  addedAt: string;
}

export interface ExportedBoard {
  name: string;
  description: string | null;
  position: number;
  color: string | null;
  createdAt: string;
  pullRequests: ExportedPullRequest[];
}

export interface ExportData {
  exportVersion: string;
  exportedAt: string;
  boards: ExportedBoard[];
}

export interface ImportRequest {
  boards: ExportedBoard[];
  overwriteExisting: boolean;
}

export interface ImportResult {
  totalBoards: number;
  importedBoards: number;
  skippedBoards: number;
  failedBoards: number;
  errors: string[];
  warnings: string[];
}

// UI State Types
export interface PRWithGitHubData extends BoardPullRequest {
  githubData?: GitHubPullRequest;
  isLoading?: boolean;
  error?: string;
}

export interface BoardWithPRs extends Board {
  pullRequests: PRWithGitHubData[];
}
