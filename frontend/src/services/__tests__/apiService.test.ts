import { beforeEach, describe, expect, it, vi } from 'vitest';

// Create mock functions
const mockGet = vi.fn();
const mockPost = vi.fn();
const mockPut = vi.fn();
const mockDelete = vi.fn();

// Mock axios.create to return our mock instance
vi.mock('axios', () => ({
  default: {
    create: vi.fn(() => ({
      get: mockGet,
      post: mockPost,
      put: mockPut,
      delete: mockDelete,
    })),
  },
}));

// Re-import after mocking
const { apiService } = await import('../apiService');

describe('apiService', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('Board Management', () => {
    it('should fetch all boards', async () => {
      const mockBoards = [
        { id: 1, name: 'Board 1', description: 'Test board 1' },
        { id: 2, name: 'Board 2', description: 'Test board 2' },
      ];

      mockGet.mockResolvedValue({ data: mockBoards });

      const boards = await apiService.getAllBoards();

      expect(boards).toEqual(mockBoards);
      expect(mockGet).toHaveBeenCalledWith('/boards');
    });

    it('should fetch board by id', async () => {
      const mockBoard = { id: 1, name: 'Board 1', description: 'Test board' };

      mockGet.mockResolvedValue({ data: mockBoard });

      const board = await apiService.getBoard(1);

      expect(board).toEqual(mockBoard);
      expect(mockGet).toHaveBeenCalledWith('/boards/1');
    });

    it('should create new board', async () => {
      const newBoard = { name: 'New Board', description: 'New test board' };
      const createdBoard = { id: 3, ...newBoard };

      mockPost.mockResolvedValue({ data: createdBoard });

      const board = await apiService.createBoard(newBoard);

      expect(board).toEqual(createdBoard);
      expect(mockPost).toHaveBeenCalledWith('/boards', newBoard);
    });

    it('should update board', async () => {
      const updatedBoard = { id: 1, name: 'Updated Board', description: 'Updated' };

      mockPut.mockResolvedValue({ data: updatedBoard });

      const board = await apiService.updateBoard(1, { name: 'Updated Board' });

      expect(board).toEqual(updatedBoard);
      expect(mockPut).toHaveBeenCalledWith('/boards/1', { name: 'Updated Board' });
    });

    it('should delete board', async () => {
      mockDelete.mockResolvedValue({});

      await apiService.deleteBoard(1);

      expect(mockDelete).toHaveBeenCalledWith('/boards/1');
    });
  });

  describe('Pull Request Management', () => {
    it('should get board pull requests', async () => {
      const mockPRs = [
        { id: 1, repository: 'owner/repo', prNumber: 1, boardStatus: 'TODO' },
      ];

      mockGet.mockResolvedValue({ data: mockPRs });

      const prs = await apiService.getBoardPullRequests(1);

      expect(prs).toEqual(mockPRs);
      expect(mockGet).toHaveBeenCalledWith('/boards/1/pull-requests', { params: {} });
    });

  it('should add pull request to board', async () => {
    const request = {
        repository: 'owner/repo',
        prNumber: 1,
        boardStatus: 'TODO' as const,
    };
    const response = { id: 1, ...request, boardId: 1, displayOrder: 0, addedAt: '2024-01-01' };

    mockPost.mockResolvedValue({ data: response });

    const result = await apiService.addPullRequestToBoard(1, request);

    expect(result).toEqual(response);
    expect(mockPost).toHaveBeenCalledWith('/boards/1/pull-requests', request);
  });

  it('should remove pull request from board', async () => {
      mockDelete.mockResolvedValue({});

      await apiService.removePullRequestFromBoard(1, 'owner/repo', 123);

      expect(mockDelete).toHaveBeenCalledWith('/boards/1/pull-requests', {
        params: { repository: 'owner/repo', prNumber: 123 },
      });
    });

    it('should update pull request status', async () => {
      const response = { id: 1, repository: 'owner/repo', prNumber: 123, boardStatus: 'IN_PROGRESS', boardId: 1 };

      mockPut.mockResolvedValue({ data: response });

      const result = await apiService.updatePullRequestStatus(1, 'owner/repo', 123, { boardStatus: 'IN_PROGRESS' });

      expect(result).toEqual(response);
      expect(mockPut).toHaveBeenCalledWith(
        '/boards/1/pull-requests',
        { repository: 'owner/repo', prNumber: 123, boardStatus: 'IN_PROGRESS' }
      );
    });
  });

  describe('Dashboard Metrics', () => {
    it('should fetch overall metrics', async () => {
      const mockMetrics = {
        totalPRs: 10,
        totalBoards: 5,
        overallStatusCounts: [{ status: 'TODO', count: 3 }],
        boardMetrics: [],
      };

      mockGet.mockResolvedValue({ data: mockMetrics });

      const metrics = await apiService.getDashboardMetrics();

      expect(metrics).toEqual(mockMetrics);
      expect(mockGet).toHaveBeenCalledWith('/dashboard/metrics');
    });

    it('should fetch board-specific metrics', async () => {
      const mockMetrics = {
        boardId: 1,
        boardName: 'Sprint 1',
        totalPRs: 5,
        statusCounts: [{ status: 'TODO', count: 2 }],
        completionPercentage: 40,
      };

      mockGet.mockResolvedValue({ data: mockMetrics });

      const metrics = await apiService.getBoardMetrics(1);

      expect(metrics).toEqual(mockMetrics);
      expect(mockGet).toHaveBeenCalledWith('/dashboard/boards/1/metrics');
    });
  });

  describe('Export/Import', () => {
    it('should export all boards', async () => {
      const mockExport = {
        exportVersion: '1.0',
        exportedAt: '2025-11-22T00:00:00Z',
        boards: [],
      };

      mockGet.mockResolvedValue({ data: mockExport });

      const exported = await apiService.exportAllBoards();

      expect(exported).toEqual(mockExport);
      expect(mockGet).toHaveBeenCalledWith('/export/boards');
    });

    it('should export specific board', async () => {
      const mockExport = {
        exportVersion: '1.0',
        exportedAt: '2025-11-22T00:00:00Z',
        boards: [{ id: 1, name: 'Board 1' }],
      };

      mockGet.mockResolvedValue({ data: mockExport });

      const exported = await apiService.exportBoard(1);

      expect(exported).toEqual(mockExport);
      expect(mockGet).toHaveBeenCalledWith('/export/boards/1');
    });

    it('should import boards', async () => {
      const exportData = {
        exportVersion: '1.0',
        exportedAt: '2024-01-01T00:00:00Z',
        boards: [],
      };
      const mockResult = {
        totalBoards: 2,
        importedBoards: 2,
        skippedBoards: 0,
        failedBoards: 0,
        errors: [],
        warnings: [],
      };

      mockPost.mockResolvedValue({ data: mockResult });

      const result = await apiService.importBoards(exportData, false);

      expect(result).toEqual(mockResult);
      expect(mockPost).toHaveBeenCalledWith('/import/boards', {
        boards: [],
        overwriteExisting: false,
      });
    });

    it('should validate import data', async () => {
      const exportData = {
        exportVersion: '1.0',
        exportedAt: '2024-01-01T00:00:00Z',
        boards: [],
      };
      const mockValidation = {
        totalBoards: 2,
        importedBoards: 0,
        skippedBoards: 0,
        failedBoards: 0,
        errors: [],
        warnings: [],
      };

      mockPost.mockResolvedValue({ data: mockValidation });

      const validation = await apiService.validateImport(exportData);

      expect(validation).toEqual(exportData);
      expect(mockPost).toHaveBeenCalledWith('/import/boards/validate', {
        boards: [],
        overwriteExisting: false,
      });
    });
  });

  describe('Error Handling', () => {
    it('should throw error on failed request', async () => {
      const errorMessage = 'Network Error';
      mockGet.mockRejectedValue(new Error(errorMessage));

      await expect(apiService.getAllBoards()).rejects.toThrow(errorMessage);
    });

    it('should throw error with response data', async () => {
      const errorResponse = {
        response: {
          data: { message: 'Board not found' },
          status: 404,
        },
      };
      mockGet.mockRejectedValue(errorResponse);

      await expect(apiService.getBoard(999)).rejects.toEqual(errorResponse);
    });
  });
});
