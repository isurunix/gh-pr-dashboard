package com.isurunix.ghdashboard.controller;

import com.isurunix.ghdashboard.dto.*;
import com.isurunix.ghdashboard.model.BoardStatus;
import com.isurunix.ghdashboard.service.BoardService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/boards")
@RequiredArgsConstructor
@Slf4j
@Tag(name = "Boards", description = "Board management endpoints")
public class BoardController {

    private final BoardService boardService;

    @GetMapping
    @Operation(summary = "Get all boards", description = "Retrieve all boards ordered by position")
    @ApiResponses(value = {
            @ApiResponse(responseCode = "200", description = "Successfully retrieved boards")
    })
    public ResponseEntity<List<BoardDTO>> getAllBoards() {
        log.debug("GET /api/boards - Fetching all boards");
        return ResponseEntity.ok(boardService.getAllBoards());
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get board by ID", description = "Retrieve a specific board with its pull requests")
    @ApiResponses(value = {
            @ApiResponse(responseCode = "200", description = "Successfully retrieved board"),
            @ApiResponse(responseCode = "404", description = "Board not found")
    })
    public ResponseEntity<BoardDTO> getBoard(
            @Parameter(description = "Board ID", example = "1") @PathVariable Long id) {
        log.debug("GET /api/boards/{} - Fetching board", id);
        return ResponseEntity.ok(boardService.getBoard(id));
    }

    @PostMapping
    @Operation(
            summary = "Create board",
            description = "Create a new board with specified name, description, color, and position. Board names must be unique."
    )
    @ApiResponses(value = {
            @ApiResponse(responseCode = "201", description = "Board created successfully"),
            @ApiResponse(responseCode = "400", description = "Invalid request - validation failed (e.g., empty name, invalid color format)"),
            @ApiResponse(responseCode = "409", description = "Conflict - board name already exists")
    })
    public ResponseEntity<BoardDTO> createBoard(@Valid @RequestBody CreateBoardRequest request) {
        log.info("POST /api/boards - Creating board: {}", request.getName());
        BoardDTO created = boardService.createBoard(request);
        return ResponseEntity.status(HttpStatus.CREATED).body(created);
    }

    @PutMapping("/{id}")
    @Operation(summary = "Update board", description = "Update an existing board")
    @ApiResponses(value = {
            @ApiResponse(responseCode = "200", description = "Board updated successfully"),
            @ApiResponse(responseCode = "400", description = "Invalid request"),
            @ApiResponse(responseCode = "404", description = "Board not found"),
            @ApiResponse(responseCode = "409", description = "Board name already exists")
    })
    public ResponseEntity<BoardDTO> updateBoard(
            @Parameter(description = "Board ID", example = "1") @PathVariable Long id,
            @Valid @RequestBody UpdateBoardRequest request) {
        log.info("PUT /api/boards/{} - Updating board", id);
        return ResponseEntity.ok(boardService.updateBoard(id, request));
    }

    @DeleteMapping("/{id}")
    @Operation(summary = "Delete board", description = "Delete a board and all its pull requests")
    @ApiResponses(value = {
            @ApiResponse(responseCode = "204", description = "Board deleted successfully"),
            @ApiResponse(responseCode = "404", description = "Board not found")
    })
    public ResponseEntity<Void> deleteBoard(
            @Parameter(description = "Board ID", example = "1") @PathVariable Long id) {
        log.info("DELETE /api/boards/{} - Deleting board", id);
        boardService.deleteBoard(id);
        return ResponseEntity.noContent().build();
    }

    @PostMapping("/{id}/pull-requests")
    @Operation(
            summary = "Add PR to board",
            description = "Add a GitHub pull request to a board. The PR is identified by repository (owner/repo) and PR number. Initial status defaults to TODO if not specified."
    )
    @ApiResponses(value = {
            @ApiResponse(responseCode = "201", description = "PR added successfully"),
            @ApiResponse(responseCode = "400", description = "Invalid request - validation failed (e.g., invalid repository format, negative PR number)"),
            @ApiResponse(responseCode = "404", description = "Board not found with specified ID"),
            @ApiResponse(responseCode = "409", description = "Conflict - PR already exists on this board")
    })
    public ResponseEntity<BoardPullRequestDTO> addPullRequest(
            @Parameter(description = "Board ID", example = "1") @PathVariable Long id,
            @Valid @RequestBody AddPRRequest request) {
        log.info("POST /api/boards/{}/pull-requests - Adding PR {}/{}", id, request.getRepository(), request.getPrNumber());
        BoardPullRequestDTO created = boardService.addPullRequest(id, request);
        return ResponseEntity.status(HttpStatus.CREATED).body(created);
    }

    @DeleteMapping("/{boardId}/pull-requests")
    @Operation(
            summary = "Remove PR from board",
            description = "Remove a pull request from a board using query parameters to specify the PR. Use repository (owner/repo format) and prNumber to identify the PR."
    )
    @ApiResponses(value = {
            @ApiResponse(responseCode = "204", description = "PR removed successfully - no content returned"),
            @ApiResponse(responseCode = "404", description = "Board or PR not found with specified identifiers")
    })
    public ResponseEntity<Void> removePullRequest(
            @Parameter(description = "Board ID", example = "1") @PathVariable Long boardId,
            @Parameter(description = "GitHub repository in owner/repo format", example = "facebook/react") @RequestParam String repository,
            @Parameter(description = "GitHub PR number", example = "42") @RequestParam Integer prNumber) {
        log.info("DELETE /api/boards/{}/pull-requests?repository={}&prNumber={} - Removing PR", boardId, repository, prNumber);
        boardService.removePullRequest(boardId, repository, prNumber);
        return ResponseEntity.noContent().build();
    }

    @PutMapping("/{boardId}/pull-requests")
    @Operation(
            summary = "Update PR status",
            description = "Update pull request status (TODO, IN_PROGRESS, IN_REVIEW, DONE) and display order within a board. Useful for drag-and-drop kanban functionality."
    )
    @ApiResponses(value = {
            @ApiResponse(responseCode = "200", description = "PR status updated successfully"),
            @ApiResponse(responseCode = "400", description = "Invalid request - validation failed (e.g., invalid status value)"),
            @ApiResponse(responseCode = "404", description = "Board or PR not found with specified identifiers")
    })
    public ResponseEntity<BoardPullRequestDTO> updatePullRequestStatus(
            @Parameter(description = "Board ID", example = "1") @PathVariable Long boardId,
            @Valid @RequestBody UpdatePRStatusRequest request) {
        log.info("PUT /api/boards/{}/pull-requests - Updating PR {}/{} status", boardId, request.getRepository(), request.getPrNumber());
        return ResponseEntity.ok(boardService.updatePullRequestStatus(boardId, request.getRepository(), request.getPrNumber(), request));
    }

    @GetMapping("/{id}/pull-requests")
    @Operation(summary = "Get board PRs", description = "Get all pull requests for a board, optionally filtered by status")
    @ApiResponses(value = {
            @ApiResponse(responseCode = "200", description = "Successfully retrieved PRs"),
            @ApiResponse(responseCode = "404", description = "Board not found")
    })
    public ResponseEntity<List<BoardPullRequestDTO>> getBoardPullRequests(
            @Parameter(description = "Board ID", example = "1") @PathVariable Long id,
            @Parameter(description = "Filter by board status (optional)") @RequestParam(required = false) BoardStatus status) {
        log.debug("GET /api/boards/{}/pull-requests - Fetching PRs", id);
        if (status != null) {
            return ResponseEntity.ok(boardService.getBoardPullRequestsByStatus(id, status));
        }
        return ResponseEntity.ok(boardService.getBoardPullRequests(id));
    }
}
