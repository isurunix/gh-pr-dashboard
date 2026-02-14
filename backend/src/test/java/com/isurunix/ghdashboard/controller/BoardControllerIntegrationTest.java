package com.isurunix.ghdashboard.controller;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.isurunix.ghdashboard.dto.AddPRRequest;
import com.isurunix.ghdashboard.dto.CreateBoardRequest;
import com.isurunix.ghdashboard.dto.UpdateBoardRequest;
import com.isurunix.ghdashboard.dto.UpdatePRStatusRequest;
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
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
@Transactional
class BoardControllerIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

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
    void getAllBoards_shouldReturnEmptyList_whenNoBoards() throws Exception {
        mockMvc.perform(get("/api/boards"))
                .andExpect(status().isOk())
                .andExpect(content().contentType(MediaType.APPLICATION_JSON))
                .andExpect(jsonPath("$", hasSize(0)));
    }

    @Test
    void getAllBoards_shouldReturnBoards_whenBoardsExist() throws Exception {
        // Given
        Board board1 = createBoard("Board 1", "Description 1", 0, "#FF5733");
        Board board2 = createBoard("Board 2", "Description 2", 1, "#33FF57");
        boardRepository.save(board1);
        boardRepository.save(board2);

        // When/Then
        mockMvc.perform(get("/api/boards"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(2)))
                .andExpect(jsonPath("$[0].name", is("Board 1")))
                .andExpect(jsonPath("$[0].color", is("#FF5733")))
                .andExpect(jsonPath("$[1].name", is("Board 2")))
                .andExpect(jsonPath("$[1].color", is("#33FF57")));
    }

    @Test
    void getBoard_shouldReturnBoard_whenBoardExists() throws Exception {
        // Given
        Board board = createBoard("Test Board", "Test Description", 0, "#FF5733");
        Board saved = boardRepository.save(board);

        // When/Then
        mockMvc.perform(get("/api/boards/{id}", saved.getId()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.name", is("Test Board")))
                .andExpect(jsonPath("$.description", is("Test Description")))
                .andExpect(jsonPath("$.color", is("#FF5733")))
                .andExpect(jsonPath("$.pullRequests", hasSize(0)));
    }

    @Test
    void getBoard_shouldReturn404_whenBoardNotFound() throws Exception {
        mockMvc.perform(get("/api/boards/{id}", 999L))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.message", containsString("Board not found")));
    }

    @Test
    void createBoard_shouldCreateBoard_withValidRequest() throws Exception {
        // Given
        CreateBoardRequest request = new CreateBoardRequest();
        request.setName("New Board");
        request.setDescription("New Description");
        request.setColor("#FF5733");

        // When/Then
        mockMvc.perform(post("/api/boards")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.name", is("New Board")))
                .andExpect(jsonPath("$.description", is("New Description")))
                .andExpect(jsonPath("$.color", is("#FF5733")))
                .andExpect(jsonPath("$.position", is(0)))
                .andExpect(jsonPath("$.id", notNullValue()));
    }

    @Test
    void createBoard_shouldReturn400_whenNameIsEmpty() throws Exception {
        // Given
        CreateBoardRequest request = new CreateBoardRequest();
        request.setName("");
        request.setColor("#FF5733");

        // When/Then
        mockMvc.perform(post("/api/boards")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isBadRequest());
    }

    @Test
    void createBoard_shouldReturn409_whenBoardNameExists() throws Exception {
        // Given
        Board existing = createBoard("Existing Board", "Description", 0, "#FF5733");
        boardRepository.save(existing);

        CreateBoardRequest request = new CreateBoardRequest();
        request.setName("Existing Board");
        request.setColor("#33FF57");

        // When/Then
        mockMvc.perform(post("/api/boards")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.message", containsString("already exists")));
    }

    @Test
    void updateBoard_shouldUpdateBoard_withValidRequest() throws Exception {
        // Given
        Board board = createBoard("Old Name", "Old Description", 0, "#FF5733");
        Board saved = boardRepository.save(board);

        UpdateBoardRequest request = new UpdateBoardRequest();
        request.setName("New Name");
        request.setDescription("New Description");
        request.setColor("#33FF57");

        // When/Then
        mockMvc.perform(put("/api/boards/{id}", saved.getId())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.name", is("New Name")))
                .andExpect(jsonPath("$.description", is("New Description")))
                .andExpect(jsonPath("$.color", is("#33FF57")));
    }

    @Test
    void updateBoard_shouldReturn404_whenBoardNotFound() throws Exception {
        // Given
        UpdateBoardRequest request = new UpdateBoardRequest();
        request.setName("New Name");

        // When/Then
        mockMvc.perform(put("/api/boards/{id}", 999L)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isNotFound());
    }

    @Test
    void deleteBoard_shouldDeleteBoard_whenBoardExists() throws Exception {
        // Given
        Board board = createBoard("Test Board", "Description", 0, "#FF5733");
        Board saved = boardRepository.save(board);

        // When/Then
        mockMvc.perform(delete("/api/boards/{id}", saved.getId()))
                .andExpect(status().isNoContent());

        // Verify deletion
        mockMvc.perform(get("/api/boards/{id}", saved.getId()))
                .andExpect(status().isNotFound());
    }

    @Test
    void deleteBoard_shouldReturn404_whenBoardNotFound() throws Exception {
        mockMvc.perform(delete("/api/boards/{id}", 999L))
                .andExpect(status().isNotFound());
    }

    @Test
    void addPullRequest_shouldAddPR_withValidRequest() throws Exception {
        // Given
        Board board = createBoard("Test Board", "Description", 0, "#FF5733");
        Board saved = boardRepository.save(board);

        AddPRRequest request = new AddPRRequest();
        request.setRepository("owner/repo");
        request.setPrNumber(123);
        request.setBoardStatus(BoardStatus.TODO);

        // When/Then
        mockMvc.perform(post("/api/boards/{id}/pull-requests", saved.getId())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.repository", is("owner/repo")))
                .andExpect(jsonPath("$.prNumber", is(123)))
                .andExpect(jsonPath("$.boardStatus", is("TODO")))
                .andExpect(jsonPath("$.displayOrder", is(0)));
    }

    @Test
    void addPullRequest_shouldReturn404_whenBoardNotFound() throws Exception {
        // Given
        AddPRRequest request = new AddPRRequest();
        request.setRepository("owner/repo");
        request.setPrNumber(123);
        request.setBoardStatus(BoardStatus.TODO);

        // When/Then
        mockMvc.perform(post("/api/boards/{id}/pull-requests", 999L)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isNotFound());
    }

    @Test
    void addPullRequest_shouldReturn409_whenPRAlreadyExists() throws Exception {
        // Given
        Board board = createBoard("Test Board", "Description", 0, "#FF5733");
        Board saved = boardRepository.save(board);

        BoardPullRequest existingPR = createBoardPullRequest(saved, "owner/repo", 123, BoardStatus.TODO, 0);
        boardPullRequestRepository.save(existingPR);

        AddPRRequest request = new AddPRRequest();
        request.setRepository("owner/repo");
        request.setPrNumber(123);
        request.setBoardStatus(BoardStatus.TODO);

        // When/Then
        mockMvc.perform(post("/api/boards/{id}/pull-requests", saved.getId())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.message", containsString("already exists")));
    }

    @Test
    void removePullRequest_shouldRemovePR_whenPRExists() throws Exception {
        // Given
        Board board = createBoard("Test Board", "Description", 0, "#FF5733");
        Board saved = boardRepository.save(board);

        BoardPullRequest pr = createBoardPullRequest(saved, "owner/repo", 123, BoardStatus.TODO, 0);
        boardPullRequestRepository.save(pr);

        // When/Then
        mockMvc.perform(delete("/api/boards/{boardId}/pull-requests", saved.getId())
                        .param("repository", "owner/repo")
                        .param("prNumber", "123"))
                .andExpect(status().isNoContent());

        // Verify deletion
        mockMvc.perform(get("/api/boards/{id}/pull-requests", saved.getId()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(0)));
    }

    @Test
    void removePullRequest_shouldReturn404_whenPRNotFound() throws Exception {
        // Given
        Board board = createBoard("Test Board", "Description", 0, "#FF5733");
        Board saved = boardRepository.save(board);

        // When/Then
        mockMvc.perform(delete("/api/boards/{boardId}/pull-requests", saved.getId())
                        .param("repository", "owner/repo")
                        .param("prNumber", "999"))
                .andExpect(status().isNotFound());
    }

    @Test
    void updatePullRequestStatus_shouldUpdateStatus_withValidRequest() throws Exception {
        // Given
        Board board = createBoard("Test Board", "Description", 0, "#FF5733");
        Board saved = boardRepository.save(board);

        BoardPullRequest pr = createBoardPullRequest(saved, "owner/repo", 123, BoardStatus.TODO, 0);
        boardPullRequestRepository.save(pr);

        UpdatePRStatusRequest request = new UpdatePRStatusRequest();
        request.setRepository("owner/repo");
        request.setPrNumber(123);
        request.setBoardStatus(BoardStatus.IN_PROGRESS);
        request.setDisplayOrder(1);

        // When/Then
        mockMvc.perform(put("/api/boards/{boardId}/pull-requests", saved.getId())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.boardStatus", is("IN_PROGRESS")))
                .andExpect(jsonPath("$.displayOrder", is(1)));
    }

    @Test
    void updatePullRequestStatus_shouldReturn404_whenPRNotFound() throws Exception {
        // Given
        Board board = createBoard("Test Board", "Description", 0, "#FF5733");
        Board saved = boardRepository.save(board);

        UpdatePRStatusRequest request = new UpdatePRStatusRequest();
        request.setRepository("owner/repo");
        request.setPrNumber(999);
        request.setBoardStatus(BoardStatus.IN_PROGRESS);

        // When/Then
        mockMvc.perform(put("/api/boards/{boardId}/pull-requests", saved.getId())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isNotFound());
    }

    @Test
    void getBoardPullRequests_shouldReturnAllPRs_whenNoStatusFilter() throws Exception {
        // Given
        Board board = createBoard("Test Board", "Description", 0, "#FF5733");
        Board saved = boardRepository.save(board);

        boardPullRequestRepository.save(createBoardPullRequest(saved, "owner/repo1", 1, BoardStatus.TODO, 0));
        boardPullRequestRepository.save(createBoardPullRequest(saved, "owner/repo2", 2, BoardStatus.IN_PROGRESS, 1));
        boardPullRequestRepository.save(createBoardPullRequest(saved, "owner/repo3", 3, BoardStatus.DONE, 2));

        // When/Then
        mockMvc.perform(get("/api/boards/{id}/pull-requests", saved.getId()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(3)))
                .andExpect(jsonPath("$[0].prNumber", is(1)))
                .andExpect(jsonPath("$[1].prNumber", is(2)))
                .andExpect(jsonPath("$[2].prNumber", is(3)));
    }

    @Test
    void getBoardPullRequests_shouldReturnFilteredPRs_whenStatusProvided() throws Exception {
        // Given
        Board board = createBoard("Test Board", "Description", 0, "#FF5733");
        Board saved = boardRepository.save(board);

        boardPullRequestRepository.save(createBoardPullRequest(saved, "owner/repo1", 1, BoardStatus.TODO, 0));
        boardPullRequestRepository.save(createBoardPullRequest(saved, "owner/repo2", 2, BoardStatus.IN_PROGRESS, 1));
        boardPullRequestRepository.save(createBoardPullRequest(saved, "owner/repo3", 3, BoardStatus.TODO, 2));

        // When/Then
        mockMvc.perform(get("/api/boards/{id}/pull-requests", saved.getId())
                        .param("status", "TODO"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(2)))
                .andExpect(jsonPath("$[0].boardStatus", is("TODO")))
                .andExpect(jsonPath("$[1].boardStatus", is("TODO")));
    }

    // Helper methods
    private Board createBoard(String name, String description, int position, String color) {
        Board board = new Board();
        board.setName(name);
        board.setDescription(description);
        board.setPosition(position);
        board.setColor(color);
        board.setCreatedAt(LocalDateTime.now());
        board.setUpdatedAt(LocalDateTime.now());
        return board;
    }

    private BoardPullRequest createBoardPullRequest(Board board, String repository, int prNumber,
                                                     BoardStatus status, int displayOrder) {
        BoardPullRequest bpr = new BoardPullRequest();
        bpr.setBoardId(board.getId());
        bpr.setRepository(repository);
        bpr.setPrNumber(prNumber);
        bpr.setBoardStatus(status);
        bpr.setDisplayOrder(displayOrder);
        bpr.setAddedAt(LocalDateTime.now());
        return bpr;
    }
}
