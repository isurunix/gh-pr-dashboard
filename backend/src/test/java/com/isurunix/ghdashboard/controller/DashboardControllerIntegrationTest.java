package com.isurunix.ghdashboard.controller;

import com.isurunix.ghdashboard.model.Board;
import com.isurunix.ghdashboard.model.BoardPullRequest;
import com.isurunix.ghdashboard.model.BoardStatus;
import com.isurunix.ghdashboard.repository.BoardPullRequestRepository;
import com.isurunix.ghdashboard.repository.BoardRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;

import static org.hamcrest.Matchers.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
@Transactional
class DashboardControllerIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private BoardRepository boardRepository;

    @Autowired
    private BoardPullRequestRepository boardPullRequestRepository;

    @BeforeEach
    void setUp() {
        boardPullRequestRepository.deleteAll();
        boardRepository.deleteAll();
    }

    @Test
    void getOverallMetrics_shouldReturnZeroMetrics_whenNoPRs() throws Exception {
        mockMvc.perform(get("/api/dashboard/metrics"))
                .andExpect(status().isOk())
                .andExpect(content().contentType(MediaType.APPLICATION_JSON))
                .andExpect(jsonPath("$.totalPRs", is(0)))
                .andExpect(jsonPath("$.overallStatusCounts", hasSize(4)))
                .andExpect(jsonPath("$.overallStatusCounts[?(@.status=='TODO')].count", hasItem(0)))
                .andExpect(jsonPath("$.overallStatusCounts[?(@.status=='IN_PROGRESS')].count", hasItem(0)))
                .andExpect(jsonPath("$.overallStatusCounts[?(@.status=='IN_REVIEW')].count", hasItem(0)))
                .andExpect(jsonPath("$.overallStatusCounts[?(@.status=='DONE')].count", hasItem(0)))
                .andExpect(jsonPath("$.boardMetrics", hasSize(0)));
    }

    @Test
    void getOverallMetrics_shouldReturnCorrectMetrics_withMultipleBoardsAndPRs() throws Exception {
        // Given
        Board board1 = createAndSaveBoard("Board 1", "Description 1", 0, "#FF5733");
        Board board2 = createAndSaveBoard("Board 2", "Description 2", 1, "#33FF57");

        // Board 1 PRs: 2 TODO, 1 IN_PROGRESS, 1 DONE
        createAndSaveBoardPR(board1, "owner/repo1", 1, BoardStatus.TODO, 0);
        createAndSaveBoardPR(board1, "owner/repo1", 2, BoardStatus.TODO, 1);
        createAndSaveBoardPR(board1, "owner/repo1", 3, BoardStatus.IN_PROGRESS, 2);
        createAndSaveBoardPR(board1, "owner/repo1", 4, BoardStatus.DONE, 3);

        // Board 2 PRs: 1 TODO, 1 IN_REVIEW, 2 DONE
        createAndSaveBoardPR(board2, "owner/repo2", 5, BoardStatus.TODO, 0);
        createAndSaveBoardPR(board2, "owner/repo2", 6, BoardStatus.IN_REVIEW, 1);
        createAndSaveBoardPR(board2, "owner/repo2", 7, BoardStatus.DONE, 2);
        createAndSaveBoardPR(board2, "owner/repo2", 8, BoardStatus.DONE, 3);

        // When/Then
        mockMvc.perform(get("/api/dashboard/metrics"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalPRs", is(8)))
                .andExpect(jsonPath("$.overallStatusCounts", hasSize(4)))
                .andExpect(jsonPath("$.overallStatusCounts[?(@.status=='TODO')].count", hasItem(3)))
                .andExpect(jsonPath("$.overallStatusCounts[?(@.status=='IN_PROGRESS')].count", hasItem(1)))
                .andExpect(jsonPath("$.overallStatusCounts[?(@.status=='IN_REVIEW')].count", hasItem(1)))
                .andExpect(jsonPath("$.overallStatusCounts[?(@.status=='DONE')].count", hasItem(3)))
                .andExpect(jsonPath("$.boardMetrics", hasSize(2)))
                .andExpect(jsonPath("$.boardMetrics[0].boardName", is("Board 1")))
                .andExpect(jsonPath("$.boardMetrics[0].totalPRs", is(4)))
                .andExpect(jsonPath("$.boardMetrics[1].boardName", is("Board 2")))
                .andExpect(jsonPath("$.boardMetrics[1].totalPRs", is(4)));
    }

    @Test
    void getOverallMetrics_shouldCalculateCompletionPercentage_correctly() throws Exception {
        // Given
        Board board = createAndSaveBoard("Test Board", "Description", 0, "#FF5733");

        // 2 TODO, 1 IN_PROGRESS, 1 IN_REVIEW, 2 DONE (total 6, done 2 = 33.33%)
        createAndSaveBoardPR(board, "owner/repo", 1, BoardStatus.TODO, 0);
        createAndSaveBoardPR(board, "owner/repo", 2, BoardStatus.TODO, 1);
        createAndSaveBoardPR(board, "owner/repo", 3, BoardStatus.IN_PROGRESS, 2);
        createAndSaveBoardPR(board, "owner/repo", 4, BoardStatus.IN_REVIEW, 3);
        createAndSaveBoardPR(board, "owner/repo", 5, BoardStatus.DONE, 4);
        createAndSaveBoardPR(board, "owner/repo", 6, BoardStatus.DONE, 5);

        // When/Then
        mockMvc.perform(get("/api/dashboard/metrics"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalPRs", is(6)))
                .andExpect(jsonPath("$.boardMetrics[0].completionPercentage", closeTo(33.33, 0.01)));
    }

    @Test
    void getBoardMetrics_shouldReturnBoardMetrics_whenBoardExists() throws Exception {
        // Given
        Board board = createAndSaveBoard("Test Board", "Description", 0, "#FF5733");

        createAndSaveBoardPR(board, "owner/repo", 1, BoardStatus.TODO, 0);
        createAndSaveBoardPR(board, "owner/repo", 2, BoardStatus.IN_PROGRESS, 1);
        createAndSaveBoardPR(board, "owner/repo", 3, BoardStatus.IN_REVIEW, 2);
        createAndSaveBoardPR(board, "owner/repo", 4, BoardStatus.DONE, 3);

        // When/Then
        mockMvc.perform(get("/api/dashboard/boards/{id}/metrics", board.getId()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.boardId", is(board.getId().intValue())))
                .andExpect(jsonPath("$.boardName", is("Test Board")))
                .andExpect(jsonPath("$.totalPRs", is(4)))
                .andExpect(jsonPath("$.statusCounts", hasSize(4)))
                .andExpect(jsonPath("$.statusCounts[?(@.status=='TODO')].count", hasItem(1)))
                .andExpect(jsonPath("$.statusCounts[?(@.status=='IN_PROGRESS')].count", hasItem(1)))
                .andExpect(jsonPath("$.statusCounts[?(@.status=='IN_REVIEW')].count", hasItem(1)))
                .andExpect(jsonPath("$.statusCounts[?(@.status=='DONE')].count", hasItem(1)))
                .andExpect(jsonPath("$.completionPercentage", closeTo(25.0, 0.01)));
    }

    @Test
    void getBoardMetrics_shouldReturn404_whenBoardNotFound() throws Exception {
        mockMvc.perform(get("/api/dashboard/boards/{id}/metrics", 999L))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.message", containsString("Board not found")));
    }

    @Test
    void getBoardMetrics_shouldReturnZeroMetrics_whenBoardHasNoPRs() throws Exception {
        // Given
        Board board = createAndSaveBoard("Empty Board", "No PRs", 0, "#FF5733");

        // When/Then
        mockMvc.perform(get("/api/dashboard/boards/{id}/metrics", board.getId()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalPRs", is(0)))
                .andExpect(jsonPath("$.statusCounts", hasSize(4)))
                .andExpect(jsonPath("$.completionPercentage", closeTo(0.0, 0.01)));
    }

    @Test
    void getBoardMetrics_shouldCalculate100PercentCompletion_whenAllDone() throws Exception {
        // Given
        Board board = createAndSaveBoard("Completed Board", "All done", 0, "#FF5733");

        createAndSaveBoardPR(board, "owner/repo", 1, BoardStatus.DONE, 0);
        createAndSaveBoardPR(board, "owner/repo", 2, BoardStatus.DONE, 1);
        createAndSaveBoardPR(board, "owner/repo", 3, BoardStatus.DONE, 2);

        // When/Then
        mockMvc.perform(get("/api/dashboard/boards/{id}/metrics", board.getId()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalPRs", is(3)))
                .andExpect(jsonPath("$.completionPercentage", is(100.0)));
    }

    // Helper methods
    private Board createAndSaveBoard(String name, String description, int position, String color) {
        Board board = new Board();
        board.setName(name);
        board.setDescription(description);
        board.setPosition(position);
        board.setColor(color);
        board.setCreatedAt(LocalDateTime.now());
        board.setUpdatedAt(LocalDateTime.now());
        return boardRepository.save(board);
    }

    private BoardPullRequest createAndSaveBoardPR(Board board, String repository, int prNumber,
                                                   BoardStatus status, int displayOrder) {
        BoardPullRequest bpr = new BoardPullRequest();
        bpr.setBoardId(board.getId());
        bpr.setRepository(repository);
        bpr.setPrNumber(prNumber);
        bpr.setBoardStatus(status);
        bpr.setDisplayOrder(displayOrder);
        bpr.setAddedAt(LocalDateTime.now());
        return boardPullRequestRepository.save(bpr);
    }
}
