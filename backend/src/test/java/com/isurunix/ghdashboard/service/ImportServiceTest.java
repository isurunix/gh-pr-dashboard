package com.isurunix.ghdashboard.service;

import com.isurunix.ghdashboard.dto.ExportedBoardDTO;
import com.isurunix.ghdashboard.dto.ExportedPullRequestDTO;
import com.isurunix.ghdashboard.dto.ImportResultDTO;
import com.isurunix.ghdashboard.model.Board;
import com.isurunix.ghdashboard.model.BoardPullRequest;
import com.isurunix.ghdashboard.model.BoardStatus;
import com.isurunix.ghdashboard.repository.BoardPullRequestRepository;
import com.isurunix.ghdashboard.repository.BoardRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.time.LocalDateTime;
import java.util.Arrays;
import java.util.Collections;
import java.util.List;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class ImportServiceTest {

    @Mock
    private BoardRepository boardRepository;

    @Mock
    private BoardPullRequestRepository boardPullRequestRepository;

    @InjectMocks
    private ImportService importService;

    private ExportedBoardDTO testExportedBoard;
    private Board existingBoard;

    @BeforeEach
    void setUp() {
        LocalDateTime now = LocalDateTime.now();

        // Setup exported board
        testExportedBoard = new ExportedBoardDTO();
        testExportedBoard.setName("Feature A");
        testExportedBoard.setDescription("Feature A development");
        testExportedBoard.setPosition(0);
        testExportedBoard.setColor("#FF5733");
        testExportedBoard.setCreatedAt(now);

        ExportedPullRequestDTO pr1 = new ExportedPullRequestDTO();
        pr1.setRepository("org/repo1");
        pr1.setPrNumber(101);
        pr1.setBoardStatus("TODO");
        pr1.setDisplayOrder(0);
        pr1.setAddedAt(now);

        ExportedPullRequestDTO pr2 = new ExportedPullRequestDTO();
        pr2.setRepository("org/repo1");
        pr2.setPrNumber(102);
        pr2.setBoardStatus("IN_PROGRESS");
        pr2.setDisplayOrder(1);
        pr2.setAddedAt(now);

        testExportedBoard.setPullRequests(Arrays.asList(pr1, pr2));

        // Setup existing board
        existingBoard = new Board();
        existingBoard.setId(1L);
        existingBoard.setName("Feature A");
        existingBoard.setDescription("Old description");
        existingBoard.setPosition(0);
        existingBoard.setColor("#000000");
    }

    @Test
    void importBoards_WithNewBoard_SuccessfullyImports() {
        // Arrange
        when(boardRepository.findAll()).thenReturn(Collections.emptyList());
        when(boardRepository.save(any(Board.class))).thenAnswer(invocation -> {
            Board board = invocation.getArgument(0);
            board.setId(1L);
            return board;
        });
        when(boardPullRequestRepository.existsByBoardIdAndRepositoryAndPrNumber(anyLong(), anyString(), anyInt()))
                .thenReturn(false);

        // Act
        ImportResultDTO result = importService.importBoards(List.of(testExportedBoard), false);

        // Assert
        assertEquals(1, result.getTotalBoards());
        assertEquals(1, result.getImportedBoards());
        assertEquals(0, result.getSkippedBoards());
        assertEquals(0, result.getFailedBoards());
        assertTrue(result.getErrors().isEmpty());

        ArgumentCaptor<Board> boardCaptor = ArgumentCaptor.forClass(Board.class);
        verify(boardRepository, times(1)).save(boardCaptor.capture());
        Board savedBoard = boardCaptor.getValue();
        assertEquals("Feature A", savedBoard.getName());
        assertEquals("Feature A development", savedBoard.getDescription());
        assertEquals("#FF5733", savedBoard.getColor());

        verify(boardPullRequestRepository, times(2)).save(any(BoardPullRequest.class));
    }

    @Test
    void importBoards_WithExistingBoardAndNoOverwrite_SkipsBoard() {
        // Arrange
        when(boardRepository.findAll()).thenReturn(List.of(existingBoard));

        // Act
        ImportResultDTO result = importService.importBoards(List.of(testExportedBoard), false);

        // Assert
        assertEquals(1, result.getTotalBoards());
        assertEquals(0, result.getImportedBoards());
        assertEquals(1, result.getSkippedBoards());
        assertEquals(0, result.getFailedBoards());
        assertEquals(1, result.getWarnings().size());
        assertTrue(result.getWarnings().get(0).contains("Skipped existing board"));

        verify(boardRepository, never()).save(any(Board.class));
        verify(boardPullRequestRepository, never()).save(any(BoardPullRequest.class));
    }

    @Test
    void importBoards_WithExistingBoardAndOverwrite_OverwritesBoard() {
        // Arrange
        when(boardRepository.findAll()).thenReturn(List.of(existingBoard));
        when(boardRepository.save(any(Board.class))).thenReturn(existingBoard);
        when(boardPullRequestRepository.findByBoardIdOrderByDisplayOrderAsc(1L)).thenReturn(Collections.emptyList());
        when(boardPullRequestRepository.existsByBoardIdAndRepositoryAndPrNumber(anyLong(), anyString(), anyInt()))
                .thenReturn(false);

        // Act
        ImportResultDTO result = importService.importBoards(List.of(testExportedBoard), true);

        // Assert
        assertEquals(1, result.getTotalBoards());
        assertEquals(1, result.getImportedBoards());
        assertEquals(0, result.getSkippedBoards());
        assertEquals(0, result.getFailedBoards());

        ArgumentCaptor<Board> boardCaptor = ArgumentCaptor.forClass(Board.class);
        verify(boardRepository, times(1)).save(boardCaptor.capture());
        Board savedBoard = boardCaptor.getValue();
        assertEquals("Feature A", savedBoard.getName());
        assertEquals("Feature A development", savedBoard.getDescription());
        assertEquals("#FF5733", savedBoard.getColor());

        verify(boardPullRequestRepository, times(1)).deleteAll(anyList());
        verify(boardPullRequestRepository, times(2)).save(any(BoardPullRequest.class));
    }

    @Test
    void importBoards_WithEmptyBoardName_FailsImport() {
        // Arrange
        ExportedBoardDTO invalidBoard = new ExportedBoardDTO();
        invalidBoard.setName("");
        invalidBoard.setDescription("Test");

        // Act
        ImportResultDTO result = importService.importBoards(List.of(invalidBoard), false);

        // Assert
        assertEquals(1, result.getTotalBoards());
        assertEquals(0, result.getImportedBoards());
        assertEquals(0, result.getSkippedBoards());
        assertEquals(1, result.getFailedBoards());
        assertEquals(1, result.getErrors().size());
        assertTrue(result.getErrors().get(0).contains("name cannot be empty"));

        verify(boardRepository, never()).save(any(Board.class));
    }

    @Test
    void importBoards_WithInvalidPRData_SkipsPRWithWarning() {
        // Arrange
        ExportedPullRequestDTO invalidPR = new ExportedPullRequestDTO();
        invalidPR.setRepository("");
        invalidPR.setPrNumber(0);
        invalidPR.setBoardStatus("TODO");

        testExportedBoard.setPullRequests(List.of(invalidPR));

        when(boardRepository.findAll()).thenReturn(Collections.emptyList());
        when(boardRepository.save(any(Board.class))).thenAnswer(invocation -> {
            Board board = invocation.getArgument(0);
            board.setId(1L);
            return board;
        });

        // Act
        ImportResultDTO result = importService.importBoards(List.of(testExportedBoard), false);

        // Assert
        assertEquals(1, result.getTotalBoards());
        assertEquals(1, result.getImportedBoards());
        assertTrue(result.getWarnings().size() >= 1);
        assertTrue(result.getWarnings().stream().anyMatch(w -> w.contains("empty repository") || w.contains("invalid number")));

        verify(boardRepository, times(1)).save(any(Board.class));
        verify(boardPullRequestRepository, never()).save(any(BoardPullRequest.class));
    }

    @Test
    void importBoards_WithDuplicatePR_SkipsPRWithWarning() {
        // Arrange
        when(boardRepository.findAll()).thenReturn(Collections.emptyList());
        when(boardRepository.save(any(Board.class))).thenAnswer(invocation -> {
            Board board = invocation.getArgument(0);
            board.setId(1L);
            return board;
        });
        when(boardPullRequestRepository.existsByBoardIdAndRepositoryAndPrNumber(1L, "org/repo1", 101))
                .thenReturn(true);
        when(boardPullRequestRepository.existsByBoardIdAndRepositoryAndPrNumber(1L, "org/repo1", 102))
                .thenReturn(false);

        // Act
        ImportResultDTO result = importService.importBoards(List.of(testExportedBoard), false);

        // Assert
        assertEquals(1, result.getTotalBoards());
        assertEquals(1, result.getImportedBoards());
        assertEquals(1, result.getWarnings().size());
        assertTrue(result.getWarnings().get(0).contains("duplicate PR"));

        verify(boardPullRequestRepository, times(1)).save(any(BoardPullRequest.class)); // Only one PR saved
    }

    @Test
    void importBoards_WithInvalidBoardStatus_DefaultsToTODO() {
        // Arrange
        ExportedPullRequestDTO prWithInvalidStatus = new ExportedPullRequestDTO();
        prWithInvalidStatus.setRepository("org/repo1");
        prWithInvalidStatus.setPrNumber(101);
        prWithInvalidStatus.setBoardStatus("INVALID_STATUS");
        prWithInvalidStatus.setDisplayOrder(0);

        testExportedBoard.setPullRequests(List.of(prWithInvalidStatus));

        when(boardRepository.findAll()).thenReturn(Collections.emptyList());
        when(boardRepository.save(any(Board.class))).thenAnswer(invocation -> {
            Board board = invocation.getArgument(0);
            board.setId(1L);
            return board;
        });
        when(boardPullRequestRepository.existsByBoardIdAndRepositoryAndPrNumber(anyLong(), anyString(), anyInt()))
                .thenReturn(false);

        // Act
        ImportResultDTO result = importService.importBoards(List.of(testExportedBoard), false);

        // Assert
        assertEquals(1, result.getImportedBoards());

        ArgumentCaptor<BoardPullRequest> prCaptor = ArgumentCaptor.forClass(BoardPullRequest.class);
        verify(boardPullRequestRepository, times(1)).save(prCaptor.capture());
        BoardPullRequest savedPR = prCaptor.getValue();
        assertEquals(BoardStatus.TODO, savedPR.getBoardStatus());
    }

    @Test
    void validateImport_WithValidData_ReturnsNoErrors() {
        // Act
        ImportResultDTO result = importService.validateImport(List.of(testExportedBoard));

        // Assert
        assertEquals(1, result.getTotalBoards());
        assertTrue(result.getErrors().isEmpty());
    }

    @Test
    void validateImport_WithEmptyList_ReturnsError() {
        // Act
        ImportResultDTO result = importService.validateImport(Collections.emptyList());

        // Assert
        assertEquals(0, result.getTotalBoards());
        assertEquals(1, result.getErrors().size());
        assertTrue(result.getErrors().get(0).contains("no boards"));
    }

    @Test
    void validateImport_WithInvalidBoardName_ReturnsError() {
        // Arrange
        testExportedBoard.setName("");

        // Act
        ImportResultDTO result = importService.validateImport(List.of(testExportedBoard));

        // Assert
        assertEquals(1, result.getTotalBoards());
        assertFalse(result.getErrors().isEmpty());
        assertTrue(result.getErrors().get(0).contains("name cannot be empty"));
    }

    @Test
    void validateImport_WithBoardNameTooLong_ReturnsError() {
        // Arrange
        testExportedBoard.setName("A".repeat(101));

        // Act
        ImportResultDTO result = importService.validateImport(List.of(testExportedBoard));

        // Assert
        assertEquals(1, result.getTotalBoards());
        assertFalse(result.getErrors().isEmpty());
        assertTrue(result.getErrors().get(0).contains("exceeds maximum length"));
    }

    @Test
    void validateImport_WithInvalidColor_ReturnsWarning() {
        // Arrange
        testExportedBoard.setColor("invalid-color");

        // Act
        ImportResultDTO result = importService.validateImport(List.of(testExportedBoard));

        // Assert
        assertEquals(1, result.getTotalBoards());
        assertTrue(result.getErrors().isEmpty());
        assertFalse(result.getWarnings().isEmpty());
        assertTrue(result.getWarnings().get(0).contains("Invalid color format"));
    }

    @Test
    void validateImport_WithInvalidPRData_ReturnsError() {
        // Arrange
        ExportedPullRequestDTO invalidPR = new ExportedPullRequestDTO();
        invalidPR.setRepository("");
        invalidPR.setPrNumber(-1);
        invalidPR.setBoardStatus("TODO");

        testExportedBoard.setPullRequests(List.of(invalidPR));

        // Act
        ImportResultDTO result = importService.validateImport(List.of(testExportedBoard));

        // Assert
        assertEquals(1, result.getTotalBoards());
        assertTrue(result.getErrors().size() >= 1);
    }

    @Test
    void validateImport_WithInvalidPRStatus_ReturnsWarning() {
        // Arrange
        ExportedPullRequestDTO prWithInvalidStatus = new ExportedPullRequestDTO();
        prWithInvalidStatus.setRepository("org/repo1");
        prWithInvalidStatus.setPrNumber(101);
        prWithInvalidStatus.setBoardStatus("INVALID_STATUS");

        testExportedBoard.setPullRequests(List.of(prWithInvalidStatus));

        // Act
        ImportResultDTO result = importService.validateImport(List.of(testExportedBoard));

        // Assert
        assertEquals(1, result.getTotalBoards());
        assertFalse(result.getWarnings().isEmpty());
        assertTrue(result.getWarnings().stream().anyMatch(w -> w.contains("Invalid board status")));
    }
}
