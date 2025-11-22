package com.isurunix.ghdashboard.service;

import com.isurunix.ghdashboard.dto.ExportDataDTO;
import com.isurunix.ghdashboard.dto.ExportedBoardDTO;
import com.isurunix.ghdashboard.dto.ExportedPullRequestDTO;
import com.isurunix.ghdashboard.exception.ApiException;
import com.isurunix.ghdashboard.model.Board;
import com.isurunix.ghdashboard.model.BoardPullRequest;
import com.isurunix.ghdashboard.repository.BoardPullRequestRepository;
import com.isurunix.ghdashboard.repository.BoardRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class ExportService {

    private static final String EXPORT_VERSION = "1.0";

    private final BoardRepository boardRepository;
    private final BoardPullRequestRepository boardPullRequestRepository;

    /**
     * Export all boards with their pull requests
     */
    @Transactional(readOnly = true)
    public ExportDataDTO exportAllBoards() {
        log.debug("Exporting all boards");

        List<Board> boards = boardRepository.findAllByOrderByPositionAsc();
        List<ExportedBoardDTO> exportedBoards = boards.stream()
                .map(this::convertBoardToExportDTO)
                .collect(Collectors.toList());

        ExportDataDTO exportData = new ExportDataDTO();
        exportData.setExportVersion(EXPORT_VERSION);
        exportData.setExportedAt(LocalDateTime.now());
        exportData.setBoards(exportedBoards);

        log.debug("Exported {} boards", exportedBoards.size());
        return exportData;
    }

    /**
     * Export a specific board with its pull requests
     */
    @Transactional(readOnly = true)
    public ExportDataDTO exportBoard(Long boardId) {
        log.debug("Exporting board: {}", boardId);

        Board board = boardRepository.findById(boardId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Board not found"));

        ExportedBoardDTO exportedBoard = convertBoardToExportDTO(board);

        ExportDataDTO exportData = new ExportDataDTO();
        exportData.setExportVersion(EXPORT_VERSION);
        exportData.setExportedAt(LocalDateTime.now());
        exportData.setBoards(List.of(exportedBoard));

        log.debug("Exported board: {}", board.getName());
        return exportData;
    }

    /**
     * Convert a Board entity to ExportedBoardDTO
     */
    private ExportedBoardDTO convertBoardToExportDTO(Board board) {
        List<BoardPullRequest> pullRequests = boardPullRequestRepository
                .findByBoardIdOrderByDisplayOrderAsc(board.getId());

        List<ExportedPullRequestDTO> exportedPRs = pullRequests.stream()
                .map(this::convertPRToExportDTO)
                .collect(Collectors.toList());

        ExportedBoardDTO dto = new ExportedBoardDTO();
        dto.setName(board.getName());
        dto.setDescription(board.getDescription());
        dto.setPosition(board.getPosition());
        dto.setColor(board.getColor());
        dto.setCreatedAt(board.getCreatedAt());
        dto.setPullRequests(exportedPRs);

        return dto;
    }

    /**
     * Convert a BoardPullRequest entity to ExportedPullRequestDTO
     */
    private ExportedPullRequestDTO convertPRToExportDTO(BoardPullRequest bpr) {
        ExportedPullRequestDTO dto = new ExportedPullRequestDTO();
        dto.setRepository(bpr.getRepository());
        dto.setPrNumber(bpr.getPrNumber());
        dto.setBoardStatus(bpr.getBoardStatus().name());
        dto.setDisplayOrder(bpr.getDisplayOrder());
        dto.setAddedAt(bpr.getAddedAt());
        return dto;
    }
}
