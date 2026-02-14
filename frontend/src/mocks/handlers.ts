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
        position: 0,
        color: '#3b82f6',
        createdAt: '2025-11-01T00:00:00Z',
        updatedAt: '2025-11-22T00:00:00Z',
        version: 1,
      },
      {
        id: 2,
        name: 'Sprint 2',
        description: 'Sprint 2 board',
        position: 1,
        color: '#10b981',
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
      position: 0,
      color: '#3b82f6',
      createdAt: '2025-11-01T00:00:00Z',
      updatedAt: '2025-11-22T00:00:00Z',
      version: 1,
      pullRequests: [
        {
          id: 1,
          boardId: parseInt(params.id as string),
          repository: 'owner/repo',
          prNumber: 42,
          boardStatus: 'TODO',
          displayOrder: 0,
          addedAt: '2025-11-01T00:00:00Z',
        },
      ],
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

  // Get board pull requests
  http.get(`${BACKEND_API_URL}/boards/:id/pull-requests`, ({ params }) => {
    return HttpResponse.json([
      {
        id: 1,
        boardId: parseInt(params.id as string),
        repository: 'owner/repo',
        prNumber: 42,
        boardStatus: 'TODO',
        displayOrder: 0,
        addedAt: '2025-11-01T00:00:00Z',
      },
      {
        id: 2,
        boardId: parseInt(params.id as string),
        repository: 'owner/repo',
        prNumber: 43,
        boardStatus: 'IN_PROGRESS',
        displayOrder: 0,
        addedAt: '2025-11-02T00:00:00Z',
      },
    ]);
  }),

  // Add pull request to board
  http.post(`${BACKEND_API_URL}/boards/:id/pull-requests`, async ({ params, request }) => {
    const body = (await request.json()) as {
      repository: string;
      prNumber: number;
      boardStatus?: string;
    };
    return HttpResponse.json(
      {
        id: Math.floor(Math.random() * 1000),
        boardId: parseInt(params.id as string),
        repository: body.repository,
        prNumber: body.prNumber,
        boardStatus: body.boardStatus || 'TODO',
        displayOrder: 0,
        addedAt: new Date().toISOString(),
      },
      { status: 201 }
    );
  }),

  // Remove pull request from board (uses query params)
  http.delete(`${BACKEND_API_URL}/boards/:boardId/pull-requests`, () => {
    return new HttpResponse(null, { status: 204 });
  }),

  // Update pull request status (uses request body with repository, prNumber, boardStatus)
  http.put(`${BACKEND_API_URL}/boards/:boardId/pull-requests`, async ({ params, request }) => {
    const body = (await request.json()) as {
      repository: string;
      prNumber: number;
      boardStatus: string;
      displayOrder?: number;
    };
    return HttpResponse.json({
      id: 1,
      boardId: parseInt(params.boardId as string),
      repository: body.repository,
      prNumber: body.prNumber,
      boardStatus: body.boardStatus,
      displayOrder: body.displayOrder ?? 0,
      addedAt: '2025-11-01T00:00:00Z',
    });
  }),

  // Get dashboard metrics
  http.get(`${BACKEND_API_URL}/dashboard/metrics`, () => {
    return HttpResponse.json({
      totalPRs: 25,
      totalBoards: 3,
      overallStatusCounts: [
        { status: 'TODO', count: 8 },
        { status: 'IN_PROGRESS', count: 7 },
        { status: 'IN_REVIEW', count: 5 },
        { status: 'DONE', count: 5 },
      ],
      boardMetrics: [
        {
          boardId: 1,
          boardName: 'Sprint 1',
          totalPRs: 12,
          statusCounts: [
            { status: 'TODO', count: 3 },
            { status: 'IN_PROGRESS', count: 5 },
            { status: 'IN_REVIEW', count: 3 },
            { status: 'DONE', count: 1 },
          ],
          completionPercentage: 8.33,
        },
      ],
    });
  }),

  // Get board metrics
  http.get(`${BACKEND_API_URL}/dashboard/boards/:id/metrics`, ({ params }) => {
    return HttpResponse.json({
      boardId: parseInt(params.id as string),
      boardName: `Board ${params.id}`,
      totalPRs: 12,
      statusCounts: [
        { status: 'TODO', count: 3 },
        { status: 'IN_PROGRESS', count: 5 },
        { status: 'IN_REVIEW', count: 3 },
        { status: 'DONE', count: 1 },
      ],
      completionPercentage: 8.33,
    });
  }),

  // Export boards
  http.get(`${BACKEND_API_URL}/export/boards`, () => {
    return HttpResponse.json({
      exportVersion: '1.0',
      exportedAt: new Date().toISOString(),
      boards: [
        {
          name: 'Sprint 1',
          description: 'Sprint 1 board',
          position: 0,
          color: '#3b82f6',
          createdAt: '2025-11-01T00:00:00Z',
          pullRequests: [],
        },
      ],
    });
  }),

  // Export specific board
  http.get(`${BACKEND_API_URL}/export/boards/:id`, () => {
    return HttpResponse.json({
      exportVersion: '1.0',
      exportedAt: new Date().toISOString(),
      boards: [
        {
          name: 'Sprint 1',
          description: 'Sprint 1 board',
          position: 0,
          color: '#3b82f6',
          createdAt: '2025-11-01T00:00:00Z',
          pullRequests: [],
        },
      ],
    });
  }),

  // Import boards
  http.post(`${BACKEND_API_URL}/import/boards`, async () => {
    return HttpResponse.json({
      totalBoards: 2,
      importedBoards: 2,
      skippedBoards: 0,
      failedBoards: 0,
      errors: [],
      warnings: [],
    });
  }),

  // Validate import
  http.post(`${BACKEND_API_URL}/import/boards/validate`, async () => {
    return HttpResponse.json({
      totalBoards: 2,
      importedBoards: 0,
      skippedBoards: 0,
      failedBoards: 0,
      errors: [],
      warnings: [],
    });
  }),
];

export const handlers = [...githubHandlers, ...backendHandlers];
