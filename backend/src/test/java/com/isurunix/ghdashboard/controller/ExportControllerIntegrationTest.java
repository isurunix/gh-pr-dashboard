package com.isurunix.ghdashboard.controller;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.isurunix.ghdashboard.dto.ExportedBoardDTO;
import com.isurunix.ghdashboard.dto.ExportedPullRequestDTO;
import com.isurunix.ghdashboard.dto.ImportRequestDTO;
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
import java.util.Arrays;
import java.util.List;

import static org.hamcrest.Matchers.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
@Transactional
class ExportControllerIntegrationTest {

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
    void exportAllBoards_shouldReturnEmptyBoards_whenNoBoards() throws Exception {
        mockMvc.perform(get("/api/export/boards"))
                .andExpect(status().isOk())
                .andExpect(content().contentType(MediaType.APPLICATION_JSON))
                .andExpect(jsonPath("$.boards", hasSize(0)))
                .andExpect(jsonPath("$.exportedAt", notNullValue()));
    }

    @Test
    void exportAllBoards_shouldExportAllBoards_withPRs() throws Exception {
        // Given
        Board board1 = createAndSaveBoard("Board 1", "Description 1", 0, "#FF5733");
        Board board2 = createAndSaveBoard("Board 2", "Description 2", 1, "#33FF57");

        createAndSaveBoardPR(board1, "owner/repo1", 1, BoardStatus.TODO, 0);
        createAndSaveBoardPR(board1, "owner/repo1", 2, BoardStatus.DONE, 1);
        createAndSaveBoardPR(board2, "owner/repo2", 3, BoardStatus.IN_PROGRESS, 0);

        // When/Then
        mockMvc.perform(get("/api/export/boards"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.boards", hasSize(2)))
                .andExpect(jsonPath("$.boards[0].name", is("Board 1")))
                .andExpect(jsonPath("$.boards[0].pullRequests", hasSize(2)))
                .andExpect(jsonPath("$.boards[0].pullRequests[0].repository", is("owner/repo1")))
                .andExpect(jsonPath("$.boards[0].pullRequests[0].prNumber", is(1)))
                .andExpect(jsonPath("$.boards[0].pullRequests[0].boardStatus", is("TODO")))
                .andExpect(jsonPath("$.boards[1].name", is("Board 2")))
                .andExpect(jsonPath("$.boards[1].pullRequests", hasSize(1)));
    }

    @Test
    void exportBoard_shouldExportSpecificBoard_whenBoardExists() throws Exception {
        // Given
        Board board = createAndSaveBoard("Test Board", "Test Description", 0, "#FF5733");
        createAndSaveBoardPR(board, "owner/repo", 123, BoardStatus.IN_REVIEW, 0);

        // When/Then
        mockMvc.perform(get("/api/export/boards/{id}", board.getId()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.boards", hasSize(1)))
                .andExpect(jsonPath("$.boards[0].name", is("Test Board")))
                .andExpect(jsonPath("$.boards[0].description", is("Test Description")))
                .andExpect(jsonPath("$.boards[0].color", is("#FF5733")))
                .andExpect(jsonPath("$.boards[0].pullRequests", hasSize(1)))
                .andExpect(jsonPath("$.boards[0].pullRequests[0].prNumber", is(123)))
                .andExpect(jsonPath("$.exportedAt", notNullValue()));
    }

    @Test
    void exportBoard_shouldReturn404_whenBoardNotFound() throws Exception {
        mockMvc.perform(get("/api/export/boards/{id}", 999L))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.message", containsString("Board not found")));
    }

    @Test
    void importBoards_shouldImportNewBoards_successfully() throws Exception {
        // Given
        ExportedBoardDTO board1 = createExportedBoard("Import Board 1", "Desc 1", "#FF5733",
                Arrays.asList(createExportedPR("owner/repo1", 1, BoardStatus.TODO, 0)));
        ExportedBoardDTO board2 = createExportedBoard("Import Board 2", "Desc 2", "#33FF57",
                Arrays.asList(createExportedPR("owner/repo2", 2, BoardStatus.DONE, 0)));

        ImportRequestDTO request = new ImportRequestDTO();
        request.setBoards(Arrays.asList(board1, board2));
        request.setOverwriteExisting(false);

        // When/Then
        mockMvc.perform(post("/api/import/boards")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.importedBoards", is(2)))
                .andExpect(jsonPath("$.skippedBoards", is(0)))
                .andExpect(jsonPath("$.failedBoards", is(0)))
                .andExpect(jsonPath("$.errors", hasSize(0)));

        // Verify boards were created
        List<Board> boards = boardRepository.findAll();
        assert boards.size() == 2;
    }

    @Test
    void importBoards_shouldSkipExistingBoards_whenOverwriteFalse() throws Exception {
        // Given - existing board
        createAndSaveBoard("Existing Board", "Old Description", 0, "#FF5733");

        ExportedBoardDTO existingBoard = createExportedBoard("Existing Board", "New Description", "#33FF57",
                Arrays.asList(createExportedPR("owner/repo", 1, BoardStatus.TODO, 0)));
        ExportedBoardDTO newBoard = createExportedBoard("New Board", "Description", "#FFFF00",
                Arrays.asList(createExportedPR("owner/repo", 2, BoardStatus.DONE, 0)));

        ImportRequestDTO request = new ImportRequestDTO();
        request.setBoards(Arrays.asList(existingBoard, newBoard));
        request.setOverwriteExisting(false);

        // When/Then
        mockMvc.perform(post("/api/import/boards")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.importedBoards", is(1)))
                .andExpect(jsonPath("$.skippedBoards", is(1)))
                .andExpect(jsonPath("$.warnings", hasSize(1)))
                .andExpect(jsonPath("$.warnings[0]", containsString("Existing Board")));
    }

    @Test
    void importBoards_shouldOverwriteExistingBoards_whenOverwriteTrue() throws Exception {
        // Given - existing board
        Board existing = createAndSaveBoard("Existing Board", "Old Description", 0, "#FF5733");
        createAndSaveBoardPR(existing, "owner/old-repo", 100, BoardStatus.TODO, 0);

        ExportedBoardDTO updatedBoard = createExportedBoard("Existing Board", "New Description", "#33FF57",
                Arrays.asList(createExportedPR("owner/new-repo", 200, BoardStatus.DONE, 0)));

        ImportRequestDTO request = new ImportRequestDTO();
        request.setBoards(Arrays.asList(updatedBoard));
        request.setOverwriteExisting(true);

        // When/Then
        mockMvc.perform(post("/api/import/boards")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.importedBoards", is(1)))
                .andExpect(jsonPath("$.skippedBoards", is(0)))
                .andExpect(jsonPath("$.warnings", hasSize(1)))
                .andExpect(jsonPath("$.warnings[0]", containsString("Existing Board")));

        // Verify board was updated
        Board updated = boardRepository.findAll().stream()
                .filter(b -> b.getName().equals("Existing Board"))
                .findFirst()
                .orElseThrow();
        assert updated.getDescription().equals("New Description");
        assert updated.getColor().equals("#33FF57");

        // Verify PRs were replaced
        List<BoardPullRequest> prs = boardPullRequestRepository.findByBoardIdOrderByDisplayOrderAsc(updated.getId());
        assert prs.size() == 1;
        assert prs.get(0).getRepository().equals("owner/new-repo");
        assert prs.get(0).getPrNumber() == 200;
    }

    @Test
    void importBoards_shouldReturnBadRequest_whenInvalidData() throws Exception {
        // Given - board with empty name
        ExportedBoardDTO invalidBoard = createExportedBoard("", "Description", "#FF5733",
                Arrays.asList());

        ImportRequestDTO request = new ImportRequestDTO();
        request.setBoards(Arrays.asList(invalidBoard));
        request.setOverwriteExisting(false);

        // When/Then
        mockMvc.perform(post("/api/import/boards")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.errors", not(empty())));
    }

    @Test
    void validateImport_shouldReturnNoErrors_withValidData() throws Exception {
        // Given
        ExportedBoardDTO validBoard = createExportedBoard("Valid Board", "Description", "#FF5733",
                Arrays.asList(createExportedPR("owner/repo", 1, BoardStatus.TODO, 0)));

        ImportRequestDTO request = new ImportRequestDTO();
        request.setBoards(Arrays.asList(validBoard));

        // When/Then
        mockMvc.perform(post("/api/import/boards/validate")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.errors", hasSize(0)));
    }

    @Test
    void validateImport_shouldReturnErrors_withInvalidData() throws Exception {
        // Given - multiple validation issues
        ExportedBoardDTO board1 = createExportedBoard("", "Description", "#FF5733", Arrays.asList());
        ExportedBoardDTO board2 = createExportedBoard("Valid Name", "Description", "invalid-color", Arrays.asList());

        ImportRequestDTO request = new ImportRequestDTO();
        request.setBoards(Arrays.asList(board1, board2));

        // When/Then
        mockMvc.perform(post("/api/import/boards/validate")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.errors", not(empty())))
                .andExpect(jsonPath("$.errors", hasItem(containsString("name"))));
    }

    @Test
    void importBoards_shouldHandleDuplicatePRsInSameBoard() throws Exception {
        // Given - board with duplicate PRs
        ExportedBoardDTO board = createExportedBoard("Test Board", "Description", "#FF5733",
                Arrays.asList(
                        createExportedPR("owner/repo", 1, BoardStatus.TODO, 0),
                        createExportedPR("owner/repo", 1, BoardStatus.DONE, 1) // Duplicate PR
                ));

        ImportRequestDTO request = new ImportRequestDTO();
        request.setBoards(Arrays.asList(board));
        request.setOverwriteExisting(false);

        // When/Then - should still succeed but only import one PR
        mockMvc.perform(post("/api/import/boards")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.importedBoards", is(1)));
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

    private ExportedBoardDTO createExportedBoard(String name, String description, String color,
                                                  List<ExportedPullRequestDTO> pullRequests) {
        ExportedBoardDTO board = new ExportedBoardDTO();
        board.setName(name);
        board.setDescription(description);
        board.setColor(color);
        board.setPullRequests(pullRequests);
        return board;
    }

    private ExportedPullRequestDTO createExportedPR(String repository, int prNumber,
                                                     BoardStatus status, int displayOrder) {
        ExportedPullRequestDTO pr = new ExportedPullRequestDTO();
        pr.setRepository(repository);
        pr.setPrNumber(prNumber);
        pr.setBoardStatus(status.name());
        pr.setDisplayOrder(displayOrder);
        return pr;
    }
}
