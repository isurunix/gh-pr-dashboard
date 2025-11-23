package com.isurunix.ghdashboard.service;

import com.isurunix.ghdashboard.dto.ExportedBoardDTO;
import com.isurunix.ghdashboard.dto.ExportedPullRequestDTO;
import com.isurunix.ghdashboard.dto.ImportResultDTO;
import com.isurunix.ghdashboard.model.Board;
import com.isurunix.ghdashboard.model.BoardPullRequest;
import com.isurunix.ghdashboard.model.BoardStatus;
import com.isurunix.ghdashboard.repository.BoardPullRequestRepository;
import com.isurunix.ghdashboard.repository.BoardRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Service
@RequiredArgsConstructor
@Slf4j
public class ImportService {

    private final BoardRepository boardRepository;
    private final BoardPullRequestRepository boardPullRequestRepository;

    /**
     * Import boards from exported data
     */
    @Transactional
    public ImportResultDTO importBoards(List<ExportedBoardDTO> boards, boolean overwriteExisting) {
        log.debug("Importing {} boards, overwrite: {}", boards.size(), overwriteExisting);

        ImportResultDTO result = new ImportResultDTO();
        result.setTotalBoards(boards.size());

        for (ExportedBoardDTO exportedBoard : boards) {
            try {
                importBoard(exportedBoard, overwriteExisting, result);
            } catch (Exception e) {
                log.error("Failed to import board: {}", exportedBoard.getName(), e);
                result.setFailedBoards(result.getFailedBoards() + 1);
                result.addError("Failed to import board '" + exportedBoard.getName() + "': " + e.getMessage());
            }
        }

        log.debug("Import completed: {} imported, {} skipped, {} failed",
                result.getImportedBoards(), result.getSkippedBoards(), result.getFailedBoards());
        return result;
    }

    /**
     * Import a single board
     */
    private void importBoard(ExportedBoardDTO exportedBoard, boolean overwriteExisting, ImportResultDTO result) {
        // Validate board name
        if (exportedBoard.getName() == null || exportedBoard.getName().trim().isEmpty()) {
            result.setFailedBoards(result.getFailedBoards() + 1);
            result.addError("Board name cannot be empty");
            return;
        }

        // Check if board already exists
        Optional<Board> existingBoard = boardRepository.findAll().stream()
                .filter(b -> b.getName().equals(exportedBoard.getName()))
                .findFirst();

        Board board;
        if (existingBoard.isPresent()) {
            if (!overwriteExisting) {
                result.setSkippedBoards(result.getSkippedBoards() + 1);
                result.addWarning("Skipped existing board: " + exportedBoard.getName());
                return;
            }
            // Overwrite existing board
            board = existingBoard.get();
            log.debug("Overwriting existing board: {}", board.getName());
            result.addWarning("Overwriting existing board: " + exportedBoard.getName());
            
            // Delete existing pull requests
            List<BoardPullRequest> existingPRs = boardPullRequestRepository
                    .findByBoardIdOrderByDisplayOrderAsc(board.getId());
            boardPullRequestRepository.deleteAll(existingPRs);
        } else {
            // Create new board
            board = new Board();
            board.setCreatedAt(LocalDateTime.now());
        }

        // Update board fields
        board.setName(exportedBoard.getName());
        board.setDescription(exportedBoard.getDescription());
        board.setPosition(exportedBoard.getPosition() != null ? exportedBoard.getPosition() : 0);
        board.setColor(exportedBoard.getColor());
        board.setUpdatedAt(LocalDateTime.now());

        board = boardRepository.save(board);
        log.debug("Saved board: {} (ID: {})", board.getName(), board.getId());

        // Import pull requests
        if (exportedBoard.getPullRequests() != null && !exportedBoard.getPullRequests().isEmpty()) {
            importPullRequests(board.getId(), exportedBoard.getPullRequests(), result);
        }

        result.setImportedBoards(result.getImportedBoards() + 1);
    }

    /**
     * Import pull requests for a board
     */
    private void importPullRequests(Long boardId, List<ExportedPullRequestDTO> exportedPRs, ImportResultDTO result) {
        for (ExportedPullRequestDTO exportedPR : exportedPRs) {
            try {
                // Validate PR data
                if (exportedPR.getRepository() == null || exportedPR.getRepository().trim().isEmpty()) {
                    result.addWarning("Skipped PR with empty repository");
                    continue;
                }
                if (exportedPR.getPrNumber() == null || exportedPR.getPrNumber() <= 0) {
                    result.addWarning("Skipped PR with invalid number in " + exportedPR.getRepository());
                    continue;
                }

                // Check if PR already exists on this board
                boolean exists = boardPullRequestRepository.existsByBoardIdAndRepositoryAndPrNumber(
                        boardId, exportedPR.getRepository(), exportedPR.getPrNumber());

                if (exists) {
                    result.addWarning("Skipped duplicate PR: " + exportedPR.getRepository() + "#" + exportedPR.getPrNumber());
                    continue;
                }

                // Create new board pull request
                BoardPullRequest bpr = new BoardPullRequest();
                bpr.setBoardId(boardId);
                bpr.setRepository(exportedPR.getRepository());
                bpr.setPrNumber(exportedPR.getPrNumber());

                // Parse board status
                try {
                    bpr.setBoardStatus(BoardStatus.valueOf(exportedPR.getBoardStatus()));
                } catch (IllegalArgumentException e) {
                    log.warn("Invalid board status '{}', defaulting to TODO", exportedPR.getBoardStatus());
                    bpr.setBoardStatus(BoardStatus.TODO);
                }

                bpr.setDisplayOrder(exportedPR.getDisplayOrder() != null ? exportedPR.getDisplayOrder() : 0);
                bpr.setAddedAt(exportedPR.getAddedAt() != null ? exportedPR.getAddedAt() : LocalDateTime.now());

                boardPullRequestRepository.save(bpr);
                log.debug("Imported PR: {}#{}", bpr.getRepository(), bpr.getPrNumber());

            } catch (Exception e) {
                log.error("Failed to import PR: {}#{}", exportedPR.getRepository(), exportedPR.getPrNumber(), e);
                result.addWarning("Failed to import PR: " + exportedPR.getRepository() + "#" + exportedPR.getPrNumber());
            }
        }
    }

    /**
     * Validate import data structure
     */
    public ImportResultDTO validateImport(List<ExportedBoardDTO> boards) {
        log.debug("Validating import data with {} boards", boards.size());

        ImportResultDTO result = new ImportResultDTO();
        result.setTotalBoards(boards.size());

        if (boards.isEmpty()) {
            result.addError("Import data contains no boards");
            return result;
        }

        for (ExportedBoardDTO board : boards) {
            validateBoard(board, result);
        }

        log.debug("Validation completed: {} errors, {} warnings", result.getErrors().size(), result.getWarnings().size());
        return result;
    }

    /**
     * Validate a single board
     */
    private void validateBoard(ExportedBoardDTO board, ImportResultDTO result) {
        if (board.getName() == null || board.getName().trim().isEmpty()) {
            result.addError("Board name cannot be empty");
            return;
        }

        if (board.getName().length() > 100) {
            result.addError("Board name exceeds maximum length (100): " + board.getName());
        }

        if (board.getColor() != null && !board.getColor().matches("^#[0-9A-Fa-f]{6}$")) {
            result.addWarning("Invalid color format for board '" + board.getName() + "': " + board.getColor());
        }

        // Validate pull requests
        if (board.getPullRequests() != null) {
            for (ExportedPullRequestDTO pr : board.getPullRequests()) {
                validatePullRequest(pr, board.getName(), result);
            }
        }
    }

    /**
     * Validate a pull request
     */
    private void validatePullRequest(ExportedPullRequestDTO pr, String boardName, ImportResultDTO result) {
        if (pr.getRepository() == null || pr.getRepository().trim().isEmpty()) {
            result.addError("PR repository cannot be empty in board: " + boardName);
        }

        if (pr.getPrNumber() == null || pr.getPrNumber() <= 0) {
            result.addError("Invalid PR number in board '" + boardName + "': " + pr.getPrNumber());
        }

        if (pr.getBoardStatus() != null) {
            try {
                BoardStatus.valueOf(pr.getBoardStatus());
            } catch (IllegalArgumentException e) {
                result.addWarning("Invalid board status '" + pr.getBoardStatus() + "' in board: " + boardName);
            }
        }
    }
}
