package com.isurunix.ghdashboard.service;

import com.isurunix.ghdashboard.dto.BoardMetricsDTO;
import com.isurunix.ghdashboard.dto.DashboardMetricsDTO;
import com.isurunix.ghdashboard.dto.StatusCountDTO;
import com.isurunix.ghdashboard.exception.ApiException;
import com.isurunix.ghdashboard.model.Board;
import com.isurunix.ghdashboard.model.BoardPullRequest;
import com.isurunix.ghdashboard.model.BoardStatus;
import com.isurunix.ghdashboard.repository.BoardPullRequestRepository;
import com.isurunix.ghdashboard.repository.BoardRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.Arrays;
import java.util.Collections;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.anyLong;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class DashboardServiceTest {

    @Mock
    private BoardRepository boardRepository;

    @Mock
    private BoardPullRequestRepository boardPullRequestRepository;

    @InjectMocks
    private DashboardService dashboardService;

    private Board testBoard1;
    private Board testBoard2;

    @BeforeEach
    void setUp() {
        testBoard1 = new Board();
        testBoard1.setId(1L);
        testBoard1.setName("Feature A");
        testBoard1.setDescription("Feature A PRs");

        testBoard2 = new Board();
        testBoard2.setId(2L);
        testBoard2.setName("Feature B");
        testBoard2.setDescription("Feature B PRs");
    }

    @Test
    void getOverallMetrics_WithMultipleBoards_ReturnsCorrectMetrics() {
        // Arrange
        List<Board> boards = Arrays.asList(testBoard1, testBoard2);
        when(boardRepository.findAll()).thenReturn(boards);
        when(boardPullRequestRepository.count()).thenReturn(10L);

        // Mock status counts for board 1
        when(boardPullRequestRepository.countByBoardIdAndStatus(1L, BoardStatus.TODO)).thenReturn(2L);
        when(boardPullRequestRepository.countByBoardIdAndStatus(1L, BoardStatus.IN_PROGRESS)).thenReturn(1L);
        when(boardPullRequestRepository.countByBoardIdAndStatus(1L, BoardStatus.IN_REVIEW)).thenReturn(1L);
        when(boardPullRequestRepository.countByBoardIdAndStatus(1L, BoardStatus.DONE)).thenReturn(1L);

        // Mock status counts for board 2
        when(boardPullRequestRepository.countByBoardIdAndStatus(2L, BoardStatus.TODO)).thenReturn(1L);
        when(boardPullRequestRepository.countByBoardIdAndStatus(2L, BoardStatus.IN_PROGRESS)).thenReturn(2L);
        when(boardPullRequestRepository.countByBoardIdAndStatus(2L, BoardStatus.IN_REVIEW)).thenReturn(1L);
        when(boardPullRequestRepository.countByBoardIdAndStatus(2L, BoardStatus.DONE)).thenReturn(1L);

        // Mock PRs for board metrics
        List<BoardPullRequest> board1PRs = Arrays.asList(
                createBoardPullRequest(1L, 1, BoardStatus.TODO),
                createBoardPullRequest(1L, 2, BoardStatus.IN_PROGRESS),
                createBoardPullRequest(1L, 3, BoardStatus.IN_REVIEW),
                createBoardPullRequest(1L, 4, BoardStatus.DONE),
                createBoardPullRequest(1L, 5, BoardStatus.TODO)
        );
        List<BoardPullRequest> board2PRs = Arrays.asList(
                createBoardPullRequest(2L, 6, BoardStatus.TODO),
                createBoardPullRequest(2L, 7, BoardStatus.IN_PROGRESS),
                createBoardPullRequest(2L, 8, BoardStatus.IN_PROGRESS),
                createBoardPullRequest(2L, 9, BoardStatus.IN_REVIEW),
                createBoardPullRequest(2L, 10, BoardStatus.DONE)
        );
        when(boardPullRequestRepository.findByBoardIdOrderByDisplayOrderAsc(1L)).thenReturn(board1PRs);
        when(boardPullRequestRepository.findByBoardIdOrderByDisplayOrderAsc(2L)).thenReturn(board2PRs);

        // Act
        DashboardMetricsDTO metrics = dashboardService.getOverallMetrics();

        // Assert
        assertNotNull(metrics);
        assertEquals(10L, metrics.getTotalPRs());
        assertEquals(2L, metrics.getTotalBoards());
        assertEquals(4, metrics.getOverallStatusCounts().size());

        // Verify overall counts
        StatusCountDTO todoCount = metrics.getOverallStatusCounts().stream()
                .filter(sc -> sc.getStatus().equals(BoardStatus.TODO.name()))
                .findFirst()
                .orElse(null);
        assertNotNull(todoCount);
        assertEquals(3L, todoCount.getCount()); // 2 + 1

        StatusCountDTO inProgressCount = metrics.getOverallStatusCounts().stream()
                .filter(sc -> sc.getStatus().equals(BoardStatus.IN_PROGRESS.name()))
                .findFirst()
                .orElse(null);
        assertNotNull(inProgressCount);
        assertEquals(3L, inProgressCount.getCount()); // 1 + 2

        // Verify board metrics
        assertEquals(2, metrics.getBoardMetrics().size());
        BoardMetricsDTO board1Metrics = metrics.getBoardMetrics().stream()
                .filter(bm -> bm.getBoardId().equals(1L))
                .findFirst()
                .orElse(null);
        assertNotNull(board1Metrics);
        assertEquals("Feature A", board1Metrics.getBoardName());
        assertEquals(5L, board1Metrics.getTotalPRs());

        verify(boardRepository, times(1)).findAll();
        verify(boardPullRequestRepository, times(1)).count();
    }

    @Test
    void getOverallMetrics_WithNoBoards_ReturnsEmptyMetrics() {
        // Arrange
        when(boardRepository.findAll()).thenReturn(Collections.emptyList());
        when(boardPullRequestRepository.count()).thenReturn(0L);

        // Act
        DashboardMetricsDTO metrics = dashboardService.getOverallMetrics();

        // Assert
        assertNotNull(metrics);
        assertEquals(0L, metrics.getTotalPRs());
        assertEquals(0L, metrics.getTotalBoards());
        assertEquals(4, metrics.getOverallStatusCounts().size());
        assertTrue(metrics.getBoardMetrics().isEmpty());

        // Verify all status counts are 0
        metrics.getOverallStatusCounts().forEach(sc -> assertEquals(0L, sc.getCount()));

        verify(boardRepository, times(1)).findAll();
        verify(boardPullRequestRepository, times(1)).count();
    }

    @Test
    void getBoardMetrics_WithValidBoardId_ReturnsCorrectMetrics() {
        // Arrange
        when(boardRepository.findById(1L)).thenReturn(Optional.of(testBoard1));

        List<BoardPullRequest> prs = Arrays.asList(
                createBoardPullRequest(1L, 1, BoardStatus.TODO),
                createBoardPullRequest(1L, 2, BoardStatus.TODO),
                createBoardPullRequest(1L, 3, BoardStatus.IN_PROGRESS),
                createBoardPullRequest(1L, 4, BoardStatus.DONE)
        );
        when(boardPullRequestRepository.findByBoardIdOrderByDisplayOrderAsc(1L)).thenReturn(prs);

        when(boardPullRequestRepository.countByBoardIdAndStatus(1L, BoardStatus.TODO)).thenReturn(2L);
        when(boardPullRequestRepository.countByBoardIdAndStatus(1L, BoardStatus.IN_PROGRESS)).thenReturn(1L);
        when(boardPullRequestRepository.countByBoardIdAndStatus(1L, BoardStatus.IN_REVIEW)).thenReturn(0L);
        when(boardPullRequestRepository.countByBoardIdAndStatus(1L, BoardStatus.DONE)).thenReturn(1L);

        // Act
        BoardMetricsDTO metrics = dashboardService.getBoardMetrics(1L);

        // Assert
        assertNotNull(metrics);
        assertEquals(1L, metrics.getBoardId());
        assertEquals("Feature A", metrics.getBoardName());
        assertEquals(4L, metrics.getTotalPRs());
        assertEquals(25.0, metrics.getCompletionPercentage()); // 1/4 = 25%

        assertEquals(4, metrics.getStatusCounts().size());
        StatusCountDTO todoCount = metrics.getStatusCounts().stream()
                .filter(sc -> sc.getStatus().equals(BoardStatus.TODO.name()))
                .findFirst()
                .orElse(null);
        assertNotNull(todoCount);
        assertEquals(2L, todoCount.getCount());

        verify(boardRepository, times(1)).findById(1L);
        verify(boardPullRequestRepository, times(1)).findByBoardIdOrderByDisplayOrderAsc(1L);
    }

    @Test
    void getBoardMetrics_WithInvalidBoardId_ThrowsApiException() {
        // Arrange
        when(boardRepository.findById(999L)).thenReturn(Optional.empty());

        // Act & Assert
        ApiException exception = assertThrows(ApiException.class, () -> {
            dashboardService.getBoardMetrics(999L);
        });

        assertEquals("Board not found", exception.getMessage());
        verify(boardRepository, times(1)).findById(999L);
        verify(boardPullRequestRepository, never()).findByBoardIdOrderByDisplayOrderAsc(anyLong());
    }

    @Test
    void getBoardMetrics_WithEmptyBoard_ReturnsZeroMetrics() {
        // Arrange
        when(boardRepository.findById(1L)).thenReturn(Optional.of(testBoard1));
        when(boardPullRequestRepository.findByBoardIdOrderByDisplayOrderAsc(1L)).thenReturn(Collections.emptyList());

        when(boardPullRequestRepository.countByBoardIdAndStatus(1L, BoardStatus.TODO)).thenReturn(0L);
        when(boardPullRequestRepository.countByBoardIdAndStatus(1L, BoardStatus.IN_PROGRESS)).thenReturn(0L);
        when(boardPullRequestRepository.countByBoardIdAndStatus(1L, BoardStatus.IN_REVIEW)).thenReturn(0L);
        when(boardPullRequestRepository.countByBoardIdAndStatus(1L, BoardStatus.DONE)).thenReturn(0L);

        // Act
        BoardMetricsDTO metrics = dashboardService.getBoardMetrics(1L);

        // Assert
        assertNotNull(metrics);
        assertEquals(1L, metrics.getBoardId());
        assertEquals("Feature A", metrics.getBoardName());
        assertEquals(0L, metrics.getTotalPRs());
        assertEquals(0.0, metrics.getCompletionPercentage());

        metrics.getStatusCounts().forEach(sc -> assertEquals(0L, sc.getCount()));

        verify(boardRepository, times(1)).findById(1L);
        verify(boardPullRequestRepository, times(1)).findByBoardIdOrderByDisplayOrderAsc(1L);
    }

    @Test
    void getBoardMetrics_WithAllDonePRs_Returns100PercentCompletion() {
        // Arrange
        when(boardRepository.findById(1L)).thenReturn(Optional.of(testBoard1));

        List<BoardPullRequest> prs = Arrays.asList(
                createBoardPullRequest(1L, 1, BoardStatus.DONE),
                createBoardPullRequest(1L, 2, BoardStatus.DONE),
                createBoardPullRequest(1L, 3, BoardStatus.DONE)
        );
        when(boardPullRequestRepository.findByBoardIdOrderByDisplayOrderAsc(1L)).thenReturn(prs);

        when(boardPullRequestRepository.countByBoardIdAndStatus(1L, BoardStatus.TODO)).thenReturn(0L);
        when(boardPullRequestRepository.countByBoardIdAndStatus(1L, BoardStatus.IN_PROGRESS)).thenReturn(0L);
        when(boardPullRequestRepository.countByBoardIdAndStatus(1L, BoardStatus.IN_REVIEW)).thenReturn(0L);
        when(boardPullRequestRepository.countByBoardIdAndStatus(1L, BoardStatus.DONE)).thenReturn(3L);

        // Act
        BoardMetricsDTO metrics = dashboardService.getBoardMetrics(1L);

        // Assert
        assertNotNull(metrics);
        assertEquals(3L, metrics.getTotalPRs());
        assertEquals(100.0, metrics.getCompletionPercentage());

        StatusCountDTO doneCount = metrics.getStatusCounts().stream()
                .filter(sc -> sc.getStatus().equals(BoardStatus.DONE.name()))
                .findFirst()
                .orElse(null);
        assertNotNull(doneCount);
        assertEquals(3L, doneCount.getCount());
    }

    @Test
    void getBoardMetrics_CalculatesCompletionPercentageCorrectly() {
        // Arrange
        when(boardRepository.findById(1L)).thenReturn(Optional.of(testBoard1));

        List<BoardPullRequest> prs = Arrays.asList(
                createBoardPullRequest(1L, 1, BoardStatus.TODO),
                createBoardPullRequest(1L, 2, BoardStatus.DONE),
                createBoardPullRequest(1L, 3, BoardStatus.DONE)
        );
        when(boardPullRequestRepository.findByBoardIdOrderByDisplayOrderAsc(1L)).thenReturn(prs);

        when(boardPullRequestRepository.countByBoardIdAndStatus(1L, BoardStatus.TODO)).thenReturn(1L);
        when(boardPullRequestRepository.countByBoardIdAndStatus(1L, BoardStatus.IN_PROGRESS)).thenReturn(0L);
        when(boardPullRequestRepository.countByBoardIdAndStatus(1L, BoardStatus.IN_REVIEW)).thenReturn(0L);
        when(boardPullRequestRepository.countByBoardIdAndStatus(1L, BoardStatus.DONE)).thenReturn(2L);

        // Act
        BoardMetricsDTO metrics = dashboardService.getBoardMetrics(1L);

        // Assert
        assertNotNull(metrics);
        assertEquals(3L, metrics.getTotalPRs());
        assertEquals(66.67, metrics.getCompletionPercentage()); // 2/3 = 66.67% (rounded)
    }

    private BoardPullRequest createBoardPullRequest(Long boardId, int prNumber, BoardStatus status) {
        BoardPullRequest bpr = new BoardPullRequest();
        bpr.setBoardId(boardId);
        bpr.setRepository("test/repo");
        bpr.setPrNumber(prNumber);
        bpr.setBoardStatus(status);
        bpr.setDisplayOrder(prNumber);
        return bpr;
    }
}
