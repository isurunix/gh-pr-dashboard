package com.isurunix.ghdashboard.service;

import com.isurunix.ghdashboard.dto.*;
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
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyLong;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class BoardServiceTest {

    @Mock
    private BoardRepository boardRepository;

    @Mock
    private BoardPullRequestRepository boardPullRequestRepository;

    @InjectMocks
    private BoardService boardService;

    private Board testBoard;
    private BoardPullRequest testBPR;

    @BeforeEach
    void setUp() {
        testBoard = new Board();
        testBoard.setId(1L);
        testBoard.setName("Test Board");
        testBoard.setDescription("Test Description");
        testBoard.setPosition(0);
        testBoard.setColor("#FF5733");
        testBoard.setCreatedAt(LocalDateTime.now());
        testBoard.setUpdatedAt(LocalDateTime.now());

        testBPR = new BoardPullRequest();
        testBPR.setId(1L);
        testBPR.setBoardId(1L);
        testBPR.setRepository("owner/repo");
        testBPR.setPrNumber(123);
        testBPR.setBoardStatus(BoardStatus.TODO);
        testBPR.setDisplayOrder(0);
        testBPR.setAddedAt(LocalDateTime.now());
    }

    @Test
    void testGetAllBoards_Success() {
        // Given
        when(boardRepository.findAllByOrderByPositionAsc()).thenReturn(Arrays.asList(testBoard));

        // When
        List<BoardDTO> boards = boardService.getAllBoards();

        // Then
        assertNotNull(boards);
        assertEquals(1, boards.size());
        assertEquals("Test Board", boards.get(0).getName());
        verify(boardRepository).findAllByOrderByPositionAsc();
    }

    @Test
    void testGetBoard_Success() {
        // Given
        when(boardRepository.findById(1L)).thenReturn(Optional.of(testBoard));
        when(boardPullRequestRepository.findByBoardIdOrderByDisplayOrderAsc(1L))
                .thenReturn(Arrays.asList(testBPR));

        // When
        BoardDTO board = boardService.getBoard(1L);

        // Then
        assertNotNull(board);
        assertEquals("Test Board", board.getName());
        assertEquals(1, board.getPullRequests().size());
        verify(boardRepository).findById(1L);
    }

    @Test
    void testGetBoard_NotFound() {
        // Given
        when(boardRepository.findById(anyLong())).thenReturn(Optional.empty());

        // When/Then
        assertThrows(ApiException.class, () -> boardService.getBoard(1L));
    }

    @Test
    void testCreateBoard_Success() {
        // Given
        CreateBoardRequest request = new CreateBoardRequest();
        request.setName("New Board");
        request.setDescription("New Description");
        request.setPosition(1);
        request.setColor("#00FF00");

        when(boardRepository.existsByName("New Board")).thenReturn(false);
        when(boardRepository.save(any(Board.class))).thenReturn(testBoard);

        // When
        BoardDTO created = boardService.createBoard(request);

        // Then
        assertNotNull(created);
        verify(boardRepository).save(any(Board.class));
    }

    @Test
    void testCreateBoard_DuplicateName() {
        // Given
        CreateBoardRequest request = new CreateBoardRequest();
        request.setName("Existing Board");

        when(boardRepository.existsByName("Existing Board")).thenReturn(true);

        // When/Then
        assertThrows(ApiException.class, () -> boardService.createBoard(request));
        verify(boardRepository, never()).save(any(Board.class));
    }

    @Test
    void testUpdateBoard_Success() {
        // Given
        UpdateBoardRequest request = new UpdateBoardRequest();
        request.setName("Updated Board");
        request.setColor("#0000FF");

        when(boardRepository.findById(1L)).thenReturn(Optional.of(testBoard));
        when(boardRepository.existsByName("Updated Board")).thenReturn(false);
        when(boardRepository.save(any(Board.class))).thenReturn(testBoard);

        // When
        BoardDTO updated = boardService.updateBoard(1L, request);

        // Then
        assertNotNull(updated);
        verify(boardRepository).save(any(Board.class));
    }

    @Test
    void testUpdateBoard_NotFound() {
        // Given
        UpdateBoardRequest request = new UpdateBoardRequest();
        when(boardRepository.findById(anyLong())).thenReturn(Optional.empty());

        // When/Then
        assertThrows(ApiException.class, () -> boardService.updateBoard(1L, request));
    }

    @Test
    void testDeleteBoard_Success() {
        // Given
        when(boardRepository.existsById(1L)).thenReturn(true);

        // When
        boardService.deleteBoard(1L);

        // Then
        verify(boardPullRequestRepository).deleteByBoardId(1L);
        verify(boardRepository).deleteById(1L);
    }

    @Test
    void testDeleteBoard_NotFound() {
        // Given
        when(boardRepository.existsById(anyLong())).thenReturn(false);

        // When/Then
        assertThrows(ApiException.class, () -> boardService.deleteBoard(1L));
    }

    @Test
    void testAddPullRequest_Success() {
        // Given
        AddPRRequest request = new AddPRRequest();
        request.setRepository("owner/repo");
        request.setPrNumber(456);
        request.setBoardStatus(BoardStatus.TODO);

        when(boardRepository.existsById(1L)).thenReturn(true);
        when(boardPullRequestRepository.existsByBoardIdAndRepositoryAndPrNumber(1L, "owner/repo", 456))
                .thenReturn(false);
        when(boardPullRequestRepository.getMaxDisplayOrder(1L, BoardStatus.TODO)).thenReturn(0);
        when(boardPullRequestRepository.save(any(BoardPullRequest.class))).thenReturn(testBPR);

        // When
        BoardPullRequestDTO added = boardService.addPullRequest(1L, request);

        // Then
        assertNotNull(added);
        verify(boardPullRequestRepository).save(any(BoardPullRequest.class));
    }

    @Test
    void testAddPullRequest_BoardNotFound() {
        // Given
        AddPRRequest request = new AddPRRequest();
        request.setRepository("owner/repo");
        request.setPrNumber(456);

        when(boardRepository.existsById(anyLong())).thenReturn(false);

        // When/Then
        assertThrows(ApiException.class, () -> boardService.addPullRequest(1L, request));
    }

    @Test
    void testAddPullRequest_Duplicate() {
        // Given
        AddPRRequest request = new AddPRRequest();
        request.setRepository("owner/repo");
        request.setPrNumber(123);

        when(boardRepository.existsById(1L)).thenReturn(true);
        when(boardPullRequestRepository.existsByBoardIdAndRepositoryAndPrNumber(1L, "owner/repo", 123))
                .thenReturn(true);

        // When/Then
        assertThrows(ApiException.class, () -> boardService.addPullRequest(1L, request));
    }

    @Test
    void testRemovePullRequest_Success() {
        // Given
        when(boardPullRequestRepository.findByBoardIdAndRepositoryAndPrNumber(1L, "owner/repo", 123))
                .thenReturn(Optional.of(testBPR));

        // When
        boardService.removePullRequest(1L, "owner/repo", 123);

        // Then
        verify(boardPullRequestRepository).delete(testBPR);
    }

    @Test
    void testRemovePullRequest_NotFound() {
        // Given
        when(boardPullRequestRepository.findByBoardIdAndRepositoryAndPrNumber(anyLong(), anyString(), anyInt()))
                .thenReturn(Optional.empty());

        // When/Then
        assertThrows(ApiException.class, () -> boardService.removePullRequest(1L, "owner/repo", 123));
    }

    @Test
    void testUpdatePullRequestStatus_Success() {
        // Given
        UpdatePRStatusRequest request = new UpdatePRStatusRequest();
        request.setBoardStatus(BoardStatus.IN_PROGRESS);
        request.setDisplayOrder(1);

        when(boardPullRequestRepository.findByBoardIdAndRepositoryAndPrNumber(1L, "owner/repo", 123))
                .thenReturn(Optional.of(testBPR));
        when(boardPullRequestRepository.getMaxDisplayOrder(1L, BoardStatus.IN_PROGRESS)).thenReturn(0);
        when(boardPullRequestRepository.save(any(BoardPullRequest.class))).thenReturn(testBPR);

        // When
        BoardPullRequestDTO updated = boardService.updatePullRequestStatus(1L, "owner/repo", 123, request);

        // Then
        assertNotNull(updated);
        verify(boardPullRequestRepository).save(any(BoardPullRequest.class));
    }

    @Test
    void testUpdatePullRequestStatus_NotFound() {
        // Given
        UpdatePRStatusRequest request = new UpdatePRStatusRequest();
        request.setBoardStatus(BoardStatus.DONE);

        when(boardPullRequestRepository.findByBoardIdAndRepositoryAndPrNumber(anyLong(), anyString(), anyInt()))
                .thenReturn(Optional.empty());

        // When/Then
        assertThrows(ApiException.class, () -> 
                boardService.updatePullRequestStatus(1L, "owner/repo", 123, request));
    }

    @Test
    void testGetBoardPullRequests_Success() {
        // Given
        when(boardPullRequestRepository.findByBoardIdOrderByDisplayOrderAsc(1L))
                .thenReturn(Arrays.asList(testBPR));

        // When
        List<BoardPullRequestDTO> prs = boardService.getBoardPullRequests(1L);

        // Then
        assertNotNull(prs);
        assertEquals(1, prs.size());
        verify(boardPullRequestRepository).findByBoardIdOrderByDisplayOrderAsc(1L);
    }

    @Test
    void testGetBoardPullRequestsByStatus_Success() {
        // Given
        when(boardPullRequestRepository.findByBoardIdAndBoardStatusOrderByDisplayOrderAsc(1L, BoardStatus.TODO))
                .thenReturn(Arrays.asList(testBPR));

        // When
        List<BoardPullRequestDTO> prs = boardService.getBoardPullRequestsByStatus(1L, BoardStatus.TODO);

        // Then
        assertNotNull(prs);
        assertEquals(1, prs.size());
        assertEquals(BoardStatus.TODO, prs.get(0).getBoardStatus());
    }
}
