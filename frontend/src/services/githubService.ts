import axios, { type AxiosError, type AxiosInstance } from 'axios';
import type {
    GitHubPullRequest,
    GitHubRepository,
    GitHubSearchResponse,
    GitHubUser,
    RateLimitInfo,
} from '../types';

const GITHUB_API_BASE_URL = 'https://api.github.com';

export class GitHubAPIError extends Error {
  status: number;
  response?: unknown;

  constructor(
    message: string,
    status: number,
    response?: unknown
  ) {
    super(message);
    this.name = 'GitHubAPIError';
    this.status = status;
    this.response = response;
  }
}

class GitHubService {
  private client: AxiosInstance;
  private token: string | null = null;
  private rateLimitInfo: RateLimitInfo | null = null;

  constructor() {
    this.client = axios.create({
      baseURL: GITHUB_API_BASE_URL,
      headers: {
        Accept: 'application/vnd.github.v3+json',
      },
    });

    // Add response interceptor to track rate limits
    this.client.interceptors.response.use(
      (response) => {
        this.updateRateLimitInfo(response.headers);
        return response;
      },
      (error: AxiosError) => {
        if (error.response) {
          this.updateRateLimitInfo(error.response.headers);
        }
        return Promise.reject(this.handleError(error));
      }
    );
  }

  /**
   * Set the GitHub personal access token
   */
  setToken(token: string): void {
    this.token = token;
    this.client.defaults.headers.common['Authorization'] = `Bearer ${token}`;
  }

  /**
   * Clear the GitHub personal access token
   */
  clearToken(): void {
    this.token = null;
    delete this.client.defaults.headers.common['Authorization'];
    this.rateLimitInfo = null;
  }

  /**
   * Get the current token
   */
  getToken(): string | null {
    return this.token;
  }

  /**
   * Check if token is set
   */
  hasToken(): boolean {
    return this.token !== null;
  }

  /**
   * Get current rate limit information
   */
  getRateLimitInfo(): RateLimitInfo | null {
    return this.rateLimitInfo;
  }

  /**
   * Get the authenticated user
   */
  async getCurrentUser(): Promise<GitHubUser> {
    this.ensureToken();
    const response = await this.client.get<GitHubUser>('/user');
    return response.data;
  }

  /**
   * Get a repository
   */
  async getRepository(owner: string, repo: string): Promise<GitHubRepository> {
    this.ensureToken();
    const response = await this.client.get<GitHubRepository>(`/repos/${owner}/${repo}`);
    return response.data;
  }

  /**
   * Get a pull request
   */
  async getPullRequest(owner: string, repo: string, prNumber: number): Promise<GitHubPullRequest> {
    this.ensureToken();
    const response = await this.client.get<GitHubPullRequest>(
      `/repos/${owner}/${repo}/pulls/${prNumber}`
    );
    return response.data;
  }

  /**
   * List pull requests for a repository
   */
  async listPullRequests(
    owner: string,
    repo: string,
    options: {
      state?: 'open' | 'closed' | 'all';
      base?: string;
      sort?: 'created' | 'updated' | 'popularity' | 'long-running';
      direction?: 'asc' | 'desc';
      per_page?: number;
      page?: number;
    } = {}
  ): Promise<GitHubPullRequest[]> {
    this.ensureToken();
    const response = await this.client.get<GitHubPullRequest[]>(
      `/repos/${owner}/${repo}/pulls`,
      { params: { state: 'open', per_page: 100, ...options } }
    );
    return response.data;
  }

  /**
   * Search pull requests
   */
  async searchPullRequests(
    query: string,
    options: {
      sort?: 'created' | 'updated' | 'comments';
      order?: 'asc' | 'desc';
      per_page?: number;
      page?: number;
    } = {}
  ): Promise<GitHubSearchResponse<GitHubPullRequest>> {
    this.ensureToken();
    const response = await this.client.get<GitHubSearchResponse<GitHubPullRequest>>(
      '/search/issues',
      {
        params: {
          q: `${query} type:pr`,
          per_page: 30,
          ...options,
        },
      }
    );
    return response.data;
  }

  /**
   * List pull requests assigned to or created by the authenticated user
   */
  async listUserPullRequests(
    options: {
      state?: 'open' | 'closed' | 'all';
      sort?: 'created' | 'updated';
      direction?: 'asc' | 'desc';
      per_page?: number;
      page?: number;
    } = {}
  ): Promise<GitHubPullRequest[]> {
    this.ensureToken();
    const user = await this.getCurrentUser();
    const searchResponse = await this.searchPullRequests(
      `involves:${user.login} is:pr`,
      {
        sort: options.sort || 'updated',
        order: options.direction || 'desc',
        per_page: options.per_page || 30,
        page: options.page || 1,
      }
    );
    return searchResponse.items;
  }

  /**
   * Search repositories
   */
  async searchRepositories(
    query: string,
    options: {
      sort?: 'stars' | 'forks' | 'updated';
      order?: 'asc' | 'desc';
      per_page?: number;
      page?: number;
    } = {}
  ): Promise<GitHubSearchResponse<GitHubRepository>> {
    this.ensureToken();
    const response = await this.client.get<GitHubSearchResponse<GitHubRepository>>(
      '/search/repositories',
      {
        params: {
          q: query,
          per_page: 30,
          ...options,
        },
      }
    );
    return response.data;
  }

  /**
   * Validate token by making a test API call
   */
  async validateToken(): Promise<boolean> {
    try {
      await this.getCurrentUser();
      return true;
    } catch {
      return false;
    }
  }

  /**
   * Update rate limit info from response headers
   */
  private updateRateLimitInfo(headers: unknown): void {
    const headersObj = headers as Record<string, string | undefined>;
    const limit = headersObj['x-ratelimit-limit'];
    const remaining = headersObj['x-ratelimit-remaining'];
    const reset = headersObj['x-ratelimit-reset'];
    const used = headersObj['x-ratelimit-used'];

    if (limit && remaining && reset) {
      this.rateLimitInfo = {
        limit: parseInt(limit, 10),
        remaining: parseInt(remaining, 10),
        reset: parseInt(reset, 10),
        used: used ? parseInt(used, 10) : 0,
      };
    }
  }

  /**
   * Ensure token is set
   */
  private ensureToken(): void {
    if (!this.token) {
      throw new GitHubAPIError('GitHub token not set. Please configure your personal access token.', 401);
    }
  }

  /**
   * Handle API errors
   */
  private handleError(error: AxiosError): GitHubAPIError {
    if (error.response) {
      const status = error.response.status;
      const data = error.response.data as { message?: string };
      const message = data?.message || error.message;

      switch (status) {
        case 401:
          return new GitHubAPIError('Unauthorized. Please check your GitHub token.', status, data);
        case 403:
          if (message.includes('rate limit')) {
            return new GitHubAPIError('GitHub API rate limit exceeded. Please try again later.', status, data);
          }
          return new GitHubAPIError('Forbidden. You may not have access to this resource.', status, data);
        case 404:
          return new GitHubAPIError('Resource not found.', status, data);
        case 422:
          return new GitHubAPIError('Validation failed. Please check your request.', status, data);
        default:
          return new GitHubAPIError(message, status, data);
      }
    }

    if (error.request) {
      return new GitHubAPIError('No response from GitHub API. Please check your connection.', 0);
    }

    return new GitHubAPIError(error.message, 0);
  }
}

// Export singleton instance
export const githubService = new GitHubService();
