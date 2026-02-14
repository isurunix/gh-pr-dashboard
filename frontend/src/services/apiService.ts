import axios, { type AxiosInstance } from 'axios';
import type {
    AddPRRequest,
    Board,
    BoardMetrics,
    BoardPullRequest,
    CreateBoardRequest,
    DashboardMetrics,
    ExportData,
    ImportRequest,
    ImportResult,
    UpdateBoardRequest,
    UpdatePRStatusRequest,
} from '../types';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080';

class APIService {
  private client: AxiosInstance;

  constructor() {
    this.client = axios.create({
      baseURL: `${API_BASE_URL}/api`,
      headers: {
        'Content-Type': 'application/json',
      },
    });
  }

  // Board Management
  async getAllBoards(): Promise<Board[]> {
    const response = await this.client.get<Board[]>('/boards');
    return response.data;
  }

  async getBoard(id: number): Promise<Board> {
    const response = await this.client.get<Board>(`/boards/${id}`);
    return response.data;
  }

  async createBoard(data: CreateBoardRequest): Promise<Board> {
    const response = await this.client.post<Board>('/boards', data);
    return response.data;
  }

  async updateBoard(id: number, data: UpdateBoardRequest): Promise<Board> {
    const response = await this.client.put<Board>(`/boards/${id}`, data);
    return response.data;
  }

  async deleteBoard(id: number): Promise<void> {
    await this.client.delete(`/boards/${id}`);
  }

  // Pull Request Management
  async getBoardPullRequests(boardId: number, status?: string): Promise<BoardPullRequest[]> {
    const response = await this.client.get<BoardPullRequest[]>(
      `/boards/${boardId}/pull-requests`,
      { params: status ? { status } : {} }
    );
    return response.data;
  }

  async addPullRequestToBoard(boardId: number, data: AddPRRequest): Promise<BoardPullRequest> {
    const response = await this.client.post<BoardPullRequest>(
      `/boards/${boardId}/pull-requests`,
      data
    );
    return response.data;
  }

  async removePullRequestFromBoard(
    boardId: number,
    repository: string,
    prNumber: number
  ): Promise<void> {
    await this.client.delete(`/boards/${boardId}/pull-requests`, {
      params: { repository, prNumber },
    });
  }

  async updatePullRequestStatus(
    boardId: number,
    repository: string,
    prNumber: number,
    data: UpdatePRStatusRequest
  ): Promise<BoardPullRequest> {
    const response = await this.client.put<BoardPullRequest>(
      `/boards/${boardId}/pull-requests`,
      {
        repository,
        prNumber,
        ...data,
      }
    );
    return response.data;
  }

  // Dashboard Metrics
  async getDashboardMetrics(): Promise<DashboardMetrics> {
    const response = await this.client.get<DashboardMetrics>('/dashboard/metrics');
    return response.data;
  }

  async getBoardMetrics(boardId: number): Promise<BoardMetrics> {
    const response = await this.client.get<BoardMetrics>(`/dashboard/boards/${boardId}/metrics`);
    return response.data;
  }

  // Export/Import
  async exportAllBoards(): Promise<ExportData> {
    const response = await this.client.get<ExportData>('/export/boards');
    return response.data;
  }

  async exportBoard(boardId: number): Promise<ExportData> {
    const response = await this.client.get<ExportData>(`/export/boards/${boardId}`);
    return response.data;
  }

  async importBoards(data: ExportData, overwriteExisting: boolean): Promise<ImportResult> {
    const request: ImportRequest = {
      boards: data.boards,
      overwriteExisting,
    };
    const response = await this.client.post<ImportResult>('/import/boards', request);
    return response.data;
  }

  async validateImport(data: ExportData): Promise<ExportData> {
    const request: ImportRequest = {
      boards: data.boards,
      overwriteExisting: false,
    };
    await this.client.post<ImportResult>('/import/boards/validate', request);
    // For validation, just return the original data if successful
    return data;
  }
}

// Export singleton instance
export const apiService = new APIService();
