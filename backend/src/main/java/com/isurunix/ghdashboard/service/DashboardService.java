package com.isurunix.ghdashboard.service;

import com.isurunix.ghdashboard.dto.BoardMetricsDTO;
import com.isurunix.ghdashboard.dto.DashboardMetricsDTO;
import com.isurunix.ghdashboard.dto.StatusCountDTO;
import com.isurunix.ghdashboard.exception.ApiException;
import com.isurunix.ghdashboard.model.Board;
import com.isurunix.ghdashboard.model.BoardStatus;
import com.isurunix.ghdashboard.repository.BoardPullRequestRepository;
import com.isurunix.ghdashboard.repository.BoardRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class DashboardService {

    private final BoardRepository boardRepository;
    private final BoardPullRequestRepository boardPullRequestRepository;

    /**
     * Get overall dashboard metrics across all boards
     */
    @Transactional(readOnly = true)
    public DashboardMetricsDTO getOverallMetrics() {
        log.debug("Calculating overall dashboard metrics");

        List<Board> boards = boardRepository.findAll();
        long totalBoards = boards.size();
        long totalPRs = boardPullRequestRepository.count();

        // Calculate overall status counts
        List<StatusCountDTO> overallStatusCounts = Arrays.stream(BoardStatus.values())
                .map(status -> {
                    long count = boards.stream()
                            .mapToLong(board -> boardPullRequestRepository.countByBoardIdAndStatus(board.getId(), status))
                            .sum();
                    return new StatusCountDTO(status.name(), count);
                })
                .collect(Collectors.toList());

        // Calculate metrics per board
        List<BoardMetricsDTO> boardMetrics = boards.stream()
                .map(this::calculateBoardMetrics)
                .collect(Collectors.toList());

        DashboardMetricsDTO metrics = new DashboardMetricsDTO();
        metrics.setTotalPRs(totalPRs);
        metrics.setTotalBoards(totalBoards);
        metrics.setOverallStatusCounts(overallStatusCounts);
        metrics.setBoardMetrics(boardMetrics);

        log.debug("Overall metrics calculated: {} boards, {} PRs", totalBoards, totalPRs);
        return metrics;
    }

    /**
     * Get metrics for a specific board
     */
    @Transactional(readOnly = true)
    public BoardMetricsDTO getBoardMetrics(Long boardId) {
        log.debug("Calculating metrics for board: {}", boardId);

        Board board = boardRepository.findById(boardId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Board not found"));

        return calculateBoardMetrics(board);
    }

    /**
     * Calculate metrics for a single board
     */
    private BoardMetricsDTO calculateBoardMetrics(Board board) {
        Long totalPRs = boardPullRequestRepository.findByBoardIdOrderByDisplayOrderAsc(board.getId())
                .stream()
                .count();

        List<StatusCountDTO> statusCounts = Arrays.stream(BoardStatus.values())
                .map(status -> {
                    long count = boardPullRequestRepository.countByBoardIdAndStatus(board.getId(), status);
                    return new StatusCountDTO(status.name(), count);
                })
                .collect(Collectors.toList());

        // Calculate completion percentage
        long doneCount = boardPullRequestRepository.countByBoardIdAndStatus(board.getId(), BoardStatus.DONE);
        double completionPercentage = totalPRs > 0 ? (doneCount * 100.0 / totalPRs) : 0.0;

        BoardMetricsDTO metrics = new BoardMetricsDTO();
        metrics.setBoardId(board.getId());
        metrics.setBoardName(board.getName());
        metrics.setTotalPRs(totalPRs);
        metrics.setStatusCounts(statusCounts);
        metrics.setCompletionPercentage(Math.round(completionPercentage * 100.0) / 100.0);

        return metrics;
    }
}
