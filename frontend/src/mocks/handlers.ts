import { http, HttpResponse } from 'msw';

const GITHUB_API_URL = 'https://api.github.com';
const BACKEND_API_URL = 'http://localhost:8080/api';

// GitHub API mock handlers
export const githubHandlers = [
  // Get current user
  http.get(`${GITHUB_API_URL}/user`, () => {
    return HttpResponse.json({
      login: 'testuser',
      id: 123,
      avatar_url: 'https://avatars.githubusercontent.com/u/123',
      name: 'Test User',
      email: 'test@example.com',
      bio: 'Test user bio',
      public_repos: 10,
      followers: 50,
      following: 30,
    });
  }),

  // Get repository
  http.get(`${GITHUB_API_URL}/repos/:owner/:repo`, ({ params }) => {
    return HttpResponse.json({
      id: 456,
      name: params.repo,
      full_name: `${params.owner}/${params.repo}`,
      owner: {
        login: params.owner,
        id: 123,
      },
      description: 'Test repository',
      private: false,
      fork: false,
      default_branch: 'main',
      stargazers_count: 100,
      watchers_count: 50,
      forks_count: 25,
    });
  }),

  // Get pull request
  http.get(`${GITHUB_API_URL}/repos/:owner/:repo/pulls/:number`, ({ params }) => {
    return HttpResponse.json({
      id: parseInt(params.number as string) * 1000,
      number: parseInt(params.number as string),
      title: `Test PR #${params.number}`,
      state: 'open',
      user: {
        login: 'testuser',
        id: 123,
      },
      body: 'Test pull request body',
      created_at: '2025-11-01T00:00:00Z',
      updated_at: '2025-11-22T00:00:00Z',
      merged_at: null,
      head: {
        ref: 'feature-branch',
        sha: 'abc123',
      },
      base: {
        ref: 'main',
        sha: 'def456',
      },
      labels: [
        { name: 'feature', color: '0e8a16' },
        { name: 'enhancement', color: 'a2eeef' },
      ],
    });
  }),

  // List pull requests
  http.get(`${GITHUB_API_URL}/repos/:owner/:repo/pulls`, () => {
    return HttpResponse.json([
      {
        id: 1000,
        number: 1,
        title: 'Test PR #1',
        state: 'open',
        user: { login: 'testuser', id: 123 },
        created_at: '2025-11-01T00:00:00Z',
        updated_at: '2025-11-22T00:00:00Z',
      },
      {
        id: 2000,
        number: 2,
        title: 'Test PR #2',
        state: 'open',
        user: { login: 'anotheruser', id: 456 },
        created_at: '2025-11-10T00:00:00Z',
        updated_at: '2025-11-21T00:00:00Z',
      },
    ]);
  }),
];

// Backend API mock handlers
export const backendHandlers = [
  // Get all boards
  http.get(`${BACKEND_API_URL}/boards`, () => {
    return HttpResponse.json([
      {
        id: 1,
        name: 'Sprint 1',
        description: 'Sprint 1 board',
        createdAt: '2025-11-01T00:00:00Z',
        updatedAt: '2025-11-22T00:00:00Z',
        version: 1,
      },
      {
        id: 2,
        name: 'Sprint 2',
        description: 'Sprint 2 board',
        createdAt: '2025-11-10T00:00:00Z',
        updatedAt: '2025-11-22T00:00:00Z',
        version: 1,
      },
    ]);
  }),

  // Get board by ID
  http.get(`${BACKEND_API_URL}/boards/:id`, ({ params }) => {
    return HttpResponse.json({
      id: parseInt(params.id as string),
      name: `Board ${params.id}`,
      description: `Test board ${params.id}`,
      createdAt: '2025-11-01T00:00:00Z',
      updatedAt: '2025-11-22T00:00:00Z',
      version: 1,
    });
  }),

  // Create board
  http.post(`${BACKEND_API_URL}/boards`, async ({ request }) => {
    const body = await request.json();
    return HttpResponse.json(
      {
        id: 3,
        ...(body as object),
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        version: 1,
      },
      { status: 201 }
    );
  }),

  // Update board
  http.put(`${BACKEND_API_URL}/boards/:id`, async ({ params, request }) => {
    const body = await request.json();
    return HttpResponse.json({
      id: parseInt(params.id as string),
      ...(body as object),
      updatedAt: new Date().toISOString(),
      version: 2,
    });
  }),

  // Delete board
  http.delete(`${BACKEND_API_URL}/boards/:id`, () => {
    return new HttpResponse(null, { status: 204 });
  }),

  // Add pull request to board
  http.post(`${BACKEND_API_URL}/boards/:id/pull-requests`, async ({ params, request }) => {
    const body = await request.json();
    return HttpResponse.json(
      {
        boardId: parseInt(params.id as string),
        pullRequestId: Math.floor(Math.random() * 1000),
      },
      { status: 201 }
    );
  }),

  // Remove pull request from board
  http.delete(`${BACKEND_API_URL}/boards/:boardId/pull-requests/:prId`, () => {
    return new HttpResponse(null, { status: 204 });
  }),

  // Update pull request status
  http.patch(`${BACKEND_API_URL}/boards/:boardId/pull-requests/:prId/status`, async ({ request }) => {
    const body = await request.json();
    return HttpResponse.json({
      boardId: 1,
      pullRequestId: 1,
      status: (body as { status: string }).status,
    });
  }),

  // Get dashboard metrics
  http.get(`${BACKEND_API_URL}/dashboard/metrics`, () => {
    return HttpResponse.json({
      totalPullRequests: 25,
      openPullRequests: 18,
      reviewsNeeded: 10,
      mergedThisWeek: 7,
    });
  }),

  // Get board metrics
  http.get(`${BACKEND_API_URL}/dashboard/metrics/board/:id`, ({ params }) => {
    return HttpResponse.json({
      boardId: parseInt(params.id as string),
      totalPullRequests: 12,
      todoCount: 3,
      inProgressCount: 5,
      inReviewCount: 3,
      doneCount: 1,
    });
  }),

  // Export boards
  http.get(`${BACKEND_API_URL}/export/boards`, () => {
    return HttpResponse.json({
      version: '1.0',
      exportedAt: new Date().toISOString(),
      boards: [
        {
          name: 'Sprint 1',
          description: 'Sprint 1 board',
          pullRequests: [],
        },
      ],
    });
  }),

  // Import boards
  http.post(`${BACKEND_API_URL}/import/boards`, async ({ request }) => {
    return HttpResponse.json({
      importedBoards: 2,
      importedPullRequests: 10,
      skippedBoards: 0,
      errors: [],
    });
  }),

  // Validate import
  http.post(`${BACKEND_API_URL}/import/validate`, async ({ request }) => {
    return HttpResponse.json({
      valid: true,
      boardsCount: 2,
      pullRequestsCount: 10,
      errors: [],
      warnings: [],
    });
  }),
];

export const handlers = [...githubHandlers, ...backendHandlers];
