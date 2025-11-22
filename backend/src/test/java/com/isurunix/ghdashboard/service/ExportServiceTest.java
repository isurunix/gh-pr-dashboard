package com.isurunix.ghdashboard.service;

import com.isurunix.ghdashboard.dto.ExportDataDTO;
import com.isurunix.ghdashboard.dto.ExportedBoardDTO;
import com.isurunix.ghdashboard.dto.ExportedPullRequestDTO;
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

import java.time.LocalDateTime;
import java.util.Arrays;
import java.util.Collections;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class ExportServiceTest {

    @Mock
    private BoardRepository boardRepository;

    @Mock
    private BoardPullRequestRepository boardPullRequestRepository;

    @InjectMocks
    private ExportService exportService;

    private Board testBoard1;
    private Board testBoard2;
    private List<BoardPullRequest> board1PRs;
    private List<BoardPullRequest> board2PRs;

    @BeforeEach
    void setUp() {
        LocalDateTime now = LocalDateTime.now();

        testBoard1 = new Board();
        testBoard1.setId(1L);
        testBoard1.setName("Feature A");
        testBoard1.setDescription("Feature A development");
        testBoard1.setPosition(0);
        testBoard1.setColor("#FF5733");
        testBoard1.setCreatedAt(now);

        testBoard2 = new Board();
        testBoard2.setId(2L);
        testBoard2.setName("Feature B");
        testBoard2.setDescription("Feature B development");
        testBoard2.setPosition(1);
        testBoard2.setColor("#33FF57");
        testBoard2.setCreatedAt(now);

        board1PRs = Arrays.asList(
                createBoardPullRequest(1L, "org/repo1", 101, BoardStatus.TODO, 0, now),
                createBoardPullRequest(1L, "org/repo1", 102, BoardStatus.IN_PROGRESS, 1, now)
        );

        board2PRs = Arrays.asList(
                createBoardPullRequest(2L, "org/repo2", 201, BoardStatus.IN_REVIEW, 0, now)
        );
    }

    @Test
    void exportAllBoards_WithMultipleBoards_ReturnsExportData() {
        // Arrange
        when(boardRepository.findAllByOrderByPositionAsc()).thenReturn(Arrays.asList(testBoard1, testBoard2));
        when(boardPullRequestRepository.findByBoardIdOrderByDisplayOrderAsc(1L)).thenReturn(board1PRs);
        when(boardPullRequestRepository.findByBoardIdOrderByDisplayOrderAsc(2L)).thenReturn(board2PRs);

        // Act
        ExportDataDTO exportData = exportService.exportAllBoards();

        // Assert
        assertNotNull(exportData);
        assertEquals("1.0", exportData.getExportVersion());
        assertNotNull(exportData.getExportedAt());
        assertEquals(2, exportData.getBoards().size());

        // Verify first board
        ExportedBoardDTO exportedBoard1 = exportData.getBoards().get(0);
        assertEquals("Feature A", exportedBoard1.getName());
        assertEquals("Feature A development", exportedBoard1.getDescription());
        assertEquals(0, exportedBoard1.getPosition());
        assertEquals("#FF5733", exportedBoard1.getColor());
        assertEquals(2, exportedBoard1.getPullRequests().size());

        // Verify first board's PRs
        ExportedPullRequestDTO pr1 = exportedBoard1.getPullRequests().get(0);
        assertEquals("org/repo1", pr1.getRepository());
        assertEquals(101, pr1.getPrNumber());
        assertEquals("TODO", pr1.getBoardStatus());
        assertEquals(0, pr1.getDisplayOrder());

        // Verify second board
        ExportedBoardDTO exportedBoard2 = exportData.getBoards().get(1);
        assertEquals("Feature B", exportedBoard2.getName());
        assertEquals(1, exportedBoard2.getPullRequests().size());

        verify(boardRepository, times(1)).findAllByOrderByPositionAsc();
        verify(boardPullRequestRepository, times(1)).findByBoardIdOrderByDisplayOrderAsc(1L);
        verify(boardPullRequestRepository, times(1)).findByBoardIdOrderByDisplayOrderAsc(2L);
    }

    @Test
    void exportAllBoards_WithNoBoards_ReturnsEmptyExportData() {
        // Arrange
        when(boardRepository.findAllByOrderByPositionAsc()).thenReturn(Collections.emptyList());

        // Act
        ExportDataDTO exportData = exportService.exportAllBoards();

        // Assert
        assertNotNull(exportData);
        assertEquals("1.0", exportData.getExportVersion());
        assertNotNull(exportData.getExportedAt());
        assertTrue(exportData.getBoards().isEmpty());

        verify(boardRepository, times(1)).findAllByOrderByPositionAsc();
        verify(boardPullRequestRepository, never()).findByBoardIdOrderByDisplayOrderAsc(anyLong());
    }

    @Test
    void exportAllBoards_WithBoardsButNoPRs_ReturnsExportDataWithEmptyPRLists() {
        // Arrange
        when(boardRepository.findAllByOrderByPositionAsc()).thenReturn(List.of(testBoard1));
        when(boardPullRequestRepository.findByBoardIdOrderByDisplayOrderAsc(1L)).thenReturn(Collections.emptyList());

        // Act
        ExportDataDTO exportData = exportService.exportAllBoards();

        // Assert
        assertNotNull(exportData);
        assertEquals(1, exportData.getBoards().size());
        ExportedBoardDTO exportedBoard = exportData.getBoards().get(0);
        assertEquals("Feature A", exportedBoard.getName());
        assertTrue(exportedBoard.getPullRequests().isEmpty());

        verify(boardRepository, times(1)).findAllByOrderByPositionAsc();
        verify(boardPullRequestRepository, times(1)).findByBoardIdOrderByDisplayOrderAsc(1L);
    }

    @Test
    void exportBoard_WithValidId_ReturnsExportDataForSingleBoard() {
        // Arrange
        when(boardRepository.findById(1L)).thenReturn(Optional.of(testBoard1));
        when(boardPullRequestRepository.findByBoardIdOrderByDisplayOrderAsc(1L)).thenReturn(board1PRs);

        // Act
        ExportDataDTO exportData = exportService.exportBoard(1L);

        // Assert
        assertNotNull(exportData);
        assertEquals("1.0", exportData.getExportVersion());
        assertNotNull(exportData.getExportedAt());
        assertEquals(1, exportData.getBoards().size());

        ExportedBoardDTO exportedBoard = exportData.getBoards().get(0);
        assertEquals("Feature A", exportedBoard.getName());
        assertEquals(2, exportedBoard.getPullRequests().size());

        verify(boardRepository, times(1)).findById(1L);
        verify(boardPullRequestRepository, times(1)).findByBoardIdOrderByDisplayOrderAsc(1L);
    }

    @Test
    void exportBoard_WithInvalidId_ThrowsApiException() {
        // Arrange
        when(boardRepository.findById(999L)).thenReturn(Optional.empty());

        // Act & Assert
        ApiException exception = assertThrows(ApiException.class, () -> {
            exportService.exportBoard(999L);
        });

        assertEquals("Board not found", exception.getMessage());
        verify(boardRepository, times(1)).findById(999L);
        verify(boardPullRequestRepository, never()).findByBoardIdOrderByDisplayOrderAsc(anyLong());
    }

    @Test
    void exportBoard_WithNoPRs_ReturnsExportDataWithEmptyPRList() {
        // Arrange
        when(boardRepository.findById(1L)).thenReturn(Optional.of(testBoard1));
        when(boardPullRequestRepository.findByBoardIdOrderByDisplayOrderAsc(1L)).thenReturn(Collections.emptyList());

        // Act
        ExportDataDTO exportData = exportService.exportBoard(1L);

        // Assert
        assertNotNull(exportData);
        assertEquals(1, exportData.getBoards().size());
        ExportedBoardDTO exportedBoard = exportData.getBoards().get(0);
        assertEquals("Feature A", exportedBoard.getName());
        assertTrue(exportedBoard.getPullRequests().isEmpty());

        verify(boardRepository, times(1)).findById(1L);
        verify(boardPullRequestRepository, times(1)).findByBoardIdOrderByDisplayOrderAsc(1L);
    }

    private BoardPullRequest createBoardPullRequest(Long boardId, String repository, int prNumber,
                                                     BoardStatus status, int displayOrder, LocalDateTime addedAt) {
        BoardPullRequest bpr = new BoardPullRequest();
        bpr.setBoardId(boardId);
        bpr.setRepository(repository);
        bpr.setPrNumber(prNumber);
        bpr.setBoardStatus(status);
        bpr.setDisplayOrder(displayOrder);
        bpr.setAddedAt(addedAt);
        return bpr;
    }
}
