package com.isurunix.ghdashboard.service;

import com.isurunix.ghdashboard.dto.*;
import com.isurunix.ghdashboard.exception.ApiException;
import com.isurunix.ghdashboard.model.Board;
import com.isurunix.ghdashboard.model.BoardPullRequest;
import com.isurunix.ghdashboard.model.BoardStatus;
import com.isurunix.ghdashboard.repository.BoardPullRequestRepository;
import com.isurunix.ghdashboard.repository.BoardRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class BoardService {

    private final BoardRepository boardRepository;
    private final BoardPullRequestRepository boardPullRequestRepository;

    /**
     * Get all boards ordered by position
     */
    @Transactional(readOnly = true)
    public List<BoardDTO> getAllBoards() {
        log.debug("Fetching all boards");
        return boardRepository.findAllByOrderByPositionAsc()
                .stream()
                .map(this::mapToDTO)
                .collect(Collectors.toList());
    }

    /**
     * Get a board by ID with its pull requests
     */
    @Transactional(readOnly = true)
    public BoardDTO getBoard(Long id) {
        log.debug("Fetching board with id: {}", id);
        Board board = boardRepository.findById(id)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Board not found"));

        BoardDTO dto = mapToDTO(board);
        dto.setPullRequests(getBoardPullRequests(id));
        return dto;
    }

    /**
     * Create a new board
     */
    @Transactional
    public BoardDTO createBoard(CreateBoardRequest request) {
        log.info("Creating new board: {}", request.getName());

        if (boardRepository.existsByName(request.getName())) {
            throw new ApiException(HttpStatus.CONFLICT, "Board with name '" + request.getName() + "' already exists");
        }

        Board board = new Board();
        board.setName(request.getName());
        board.setDescription(request.getDescription());
        board.setPosition(request.getPosition() != null ? request.getPosition() : 0);
        board.setColor(request.getColor());

        Board saved = boardRepository.save(board);
        log.info("Created board with id: {}", saved.getId());
        return mapToDTO(saved);
    }

    /**
     * Update an existing board
     */
    @Transactional
    public BoardDTO updateBoard(Long id, UpdateBoardRequest request) {
        log.info("Updating board with id: {}", id);

        Board board = boardRepository.findById(id)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Board not found"));

        if (request.getName() != null) {
            if (!request.getName().equals(board.getName()) && boardRepository.existsByName(request.getName())) {
                throw new ApiException(HttpStatus.CONFLICT, "Board with name '" + request.getName() + "' already exists");
            }
            board.setName(request.getName());
        }
        if (request.getDescription() != null) {
            board.setDescription(request.getDescription());
        }
        if (request.getPosition() != null) {
            board.setPosition(request.getPosition());
        }
        if (request.getColor() != null) {
            board.setColor(request.getColor());
        }

        Board updated = boardRepository.save(board);
        log.info("Updated board with id: {}", id);
        return mapToDTO(updated);
    }

    /**
     * Delete a board and all its pull requests
     */
    @Transactional
    public void deleteBoard(Long id) {
        log.info("Deleting board with id: {}", id);

        if (!boardRepository.existsById(id)) {
            throw new ApiException(HttpStatus.NOT_FOUND, "Board not found");
        }

        boardPullRequestRepository.deleteByBoardId(id);
        boardRepository.deleteById(id);
        log.info("Deleted board with id: {}", id);
    }

    /**
     * Add a pull request to a board
     */
    @Transactional
    public BoardPullRequestDTO addPullRequest(Long boardId, AddPRRequest request) {
        log.info("Adding PR {}/{} to board {}", request.getRepository(), request.getPrNumber(), boardId);

        if (!boardRepository.existsById(boardId)) {
            throw new ApiException(HttpStatus.NOT_FOUND, "Board not found");
        }

        if (boardPullRequestRepository.existsByBoardIdAndRepositoryAndPrNumber(
                boardId, request.getRepository(), request.getPrNumber())) {
            throw new ApiException(HttpStatus.CONFLICT, "PR already exists on this board");
        }

        BoardStatus status = request.getBoardStatus() != null ? request.getBoardStatus() : BoardStatus.TODO;
        Integer maxOrder = boardPullRequestRepository.getMaxDisplayOrder(boardId, status);
        
        BoardPullRequest bpr = new BoardPullRequest();
        bpr.setBoardId(boardId);
        bpr.setRepository(request.getRepository());
        bpr.setPrNumber(request.getPrNumber());
        bpr.setBoardStatus(status);
        bpr.setDisplayOrder(maxOrder + 1);

        BoardPullRequest saved = boardPullRequestRepository.save(bpr);
        log.info("Added PR to board with id: {}", saved.getId());
        return mapToPRDTO(saved);
    }

    /**
     * Remove a pull request from a board
     */
    @Transactional
    public void removePullRequest(Long boardId, String repository, Integer prNumber) {
        log.info("Removing PR {}/{} from board {}", repository, prNumber, boardId);

        BoardPullRequest bpr = boardPullRequestRepository
                .findByBoardIdAndRepositoryAndPrNumber(boardId, repository, prNumber)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "PR not found on this board"));

        boardPullRequestRepository.delete(bpr);
        log.info("Removed PR from board");
    }

    /**
     * Update pull request status and display order
     */
    @Transactional
    public BoardPullRequestDTO updatePullRequestStatus(Long boardId, String repository, Integer prNumber, 
                                                       UpdatePRStatusRequest request) {
        log.info("Updating PR {}/{} on board {} to status {}", repository, prNumber, boardId, request.getBoardStatus());

        BoardPullRequest bpr = boardPullRequestRepository
                .findByBoardIdAndRepositoryAndPrNumber(boardId, repository, prNumber)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "PR not found on this board"));

        boolean statusChanged = !bpr.getBoardStatus().equals(request.getBoardStatus());
        
        if (statusChanged) {
            bpr.setBoardStatus(request.getBoardStatus());
            Integer maxOrder = boardPullRequestRepository.getMaxDisplayOrder(boardId, request.getBoardStatus());
            bpr.setDisplayOrder(request.getDisplayOrder() != null ? request.getDisplayOrder() : maxOrder + 1);
        } else if (request.getDisplayOrder() != null) {
            bpr.setDisplayOrder(request.getDisplayOrder());
        }

        BoardPullRequest updated = boardPullRequestRepository.save(bpr);
        log.info("Updated PR status");
        return mapToPRDTO(updated);
    }

    /**
     * Get all pull requests for a board
     */
    @Transactional(readOnly = true)
    public List<BoardPullRequestDTO> getBoardPullRequests(Long boardId) {
        return boardPullRequestRepository.findByBoardIdOrderByDisplayOrderAsc(boardId)
                .stream()
                .map(this::mapToPRDTO)
                .collect(Collectors.toList());
    }

    /**
     * Get pull requests for a board by status
     */
    @Transactional(readOnly = true)
    public List<BoardPullRequestDTO> getBoardPullRequestsByStatus(Long boardId, BoardStatus status) {
        return boardPullRequestRepository.findByBoardIdAndBoardStatusOrderByDisplayOrderAsc(boardId, status)
                .stream()
                .map(this::mapToPRDTO)
                .collect(Collectors.toList());
    }

    private BoardDTO mapToDTO(Board board) {
        BoardDTO dto = new BoardDTO();
        dto.setId(board.getId());
        dto.setName(board.getName());
        dto.setDescription(board.getDescription());
        dto.setPosition(board.getPosition());
        dto.setColor(board.getColor());
        dto.setCreatedAt(board.getCreatedAt());
        dto.setUpdatedAt(board.getUpdatedAt());
        return dto;
    }

    private BoardPullRequestDTO mapToPRDTO(BoardPullRequest bpr) {
        BoardPullRequestDTO dto = new BoardPullRequestDTO();
        dto.setId(bpr.getId());
        dto.setBoardId(bpr.getBoardId());
        dto.setRepository(bpr.getRepository());
        dto.setPrNumber(bpr.getPrNumber());
        dto.setBoardStatus(bpr.getBoardStatus());
        dto.setDisplayOrder(bpr.getDisplayOrder());
        dto.setAddedAt(bpr.getAddedAt());
        return dto;
    }
}
