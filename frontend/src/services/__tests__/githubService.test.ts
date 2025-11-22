import { http, HttpResponse } from 'msw';
import { beforeEach, describe, expect, it } from 'vitest';
import { server } from '../../mocks/server';

// Import githubService
const { githubService, GitHubAPIError } = await import('../githubService');

describe('GitHubService', () => {
  const mockToken = 'ghp_test_token_123';
  const GITHUB_API = 'https://api.github.com';

  beforeEach(() => {
    server.resetHandlers();
    githubService.setToken(mockToken);
  });

  describe('Token Management', () => {
    it('should set and check if token exists', () => {
      const newToken = 'ghp_new_token_456';
      githubService.setToken(newToken);
      expect(githubService.hasToken()).toBe(true);
    });

    it('should clear token', () => {
      githubService.clearToken();
      expect(githubService.hasToken()).toBe(false);
    });
  });

  describe('API Calls', () => {
    it('should fetch current user successfully', async () => {
      const mockUser = {
        login: 'testuser',
        id: 123,
        avatar_url: 'https://avatars.githubusercontent.com/u/123',
        name: 'Test User',
        email: 'test@example.com',
      };

      server.use(
        http.get(`${GITHUB_API}/user`, () => {
          return HttpResponse.json(mockUser);
        })
      );

      const user = await githubService.getCurrentUser();
      expect(user).toEqual(mockUser);
    });

    it('should fetch repository successfully', async () => {
      const mockRepo = {
        id: 456,
        name: 'test-repo',
        full_name: 'testuser/test-repo',
        owner: { login: 'testuser', id: 123 },
        description: 'Test repository',
      };

      server.use(
        http.get(`${GITHUB_API}/repos/testuser/test-repo`, () => {
          return HttpResponse.json(mockRepo);
        })
      );

      const repo = await githubService.getRepository('testuser', 'test-repo');
      expect(repo).toEqual(mockRepo);
    });

    it('should fetch pull request successfully', async () => {
      const mockPR = {
        id: 789,
        number: 1,
        title: 'Test PR',
        state: 'open',
        user: { login: 'testuser', id: 123 },
        created_at: '2025-01-01T00:00:00Z',
        updated_at: '2025-01-02T00:00:00Z',
      };

      server.use(
        http.get(`${GITHUB_API}/repos/testuser/test-repo/pulls/1`, () => {
          return HttpResponse.json(mockPR);
        })
      );

      const pr = await githubService.getPullRequest('testuser', 'test-repo', 1);
      expect(pr).toEqual(mockPR);
    });

    it('should list pull requests', async () => {
      const mockPRs = [
        { id: 1, number: 1, title: 'PR 1' },
        { id: 2, number: 2, title: 'PR 2' },
      ];

      server.use(
        http.get(`${GITHUB_API}/repos/testuser/test-repo/pulls`, () => {
          return HttpResponse.json(mockPRs);
        })
      );

      const prs = await githubService.listPullRequests('testuser', 'test-repo');
      expect(prs).toEqual(mockPRs);
    });
  });

  describe('Error Handling', () => {
  it('should throw GitHubAPIError on 401', async () => {
    server.use(
      http.get(`${GITHUB_API}/user`, () => {
        return HttpResponse.json(
          { message: 'Bad credentials' },
          { status: 401 }
        );
      })
    );

    await expect(githubService.getCurrentUser()).rejects.toThrow(GitHubAPIError);
    await expect(githubService.getCurrentUser()).rejects.toThrow(/Unauthorized/);
  });    it('should throw GitHubAPIError on 404', async () => {
      server.use(
        http.get(`${GITHUB_API}/repos/owner/repo`, () => {
          return HttpResponse.json(
            { message: 'Not Found' },
            { status: 404 }
          );
        })
      );

      await expect(githubService.getRepository('owner', 'repo')).rejects.toThrow(/not found/);
    });
  });

  describe('validateToken', () => {
    it('should return true for valid token', async () => {
      server.use(
        http.get(`${GITHUB_API}/user`, () => {
          return HttpResponse.json({ login: 'testuser' });
        })
      );

      const isValid = await githubService.validateToken();
      expect(isValid).toBe(true);
    });

    it('should return false for invalid token', async () => {
      server.use(
        http.get(`${GITHUB_API}/user`, () => {
          return HttpResponse.json(
            { message: 'Bad credentials' },
            { status: 401 }
          );
        })
      );

      const isValid = await githubService.validateToken();
      expect(isValid).toBe(false);
    });

    it('should return false when no token is set', async () => {
      githubService.clearToken();
      const isValid = await githubService.validateToken();
      expect(isValid).toBe(false);
    });
  });

  describe('Rate Limit', () => {
    it('should track rate limit from headers', async () => {
      server.use(
        http.get(`${GITHUB_API}/user`, () => {
          return HttpResponse.json(
            { login: 'testuser' },
            {
              headers: {
                'x-ratelimit-limit': '5000',
                'x-ratelimit-remaining': '4999',
                'x-ratelimit-reset': String(Math.floor(Date.now() / 1000) + 3600),
              },
            }
          );
        })
      );

      await githubService.getCurrentUser();
      const rateLimit = githubService.getRateLimitInfo();
      
      expect(rateLimit).not.toBeNull();
      expect(rateLimit?.limit).toBe(5000);
      expect(rateLimit?.remaining).toBe(4999);
    });
  });
});
