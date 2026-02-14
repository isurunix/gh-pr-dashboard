package com.isurunix.ghdashboard.repository;

import com.isurunix.ghdashboard.model.BoardPullRequest;
import com.isurunix.ghdashboard.model.BoardStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface BoardPullRequestRepository extends JpaRepository<BoardPullRequest, Long> {

    /**
     * Find all PRs for a board ordered by display order
     */
    List<BoardPullRequest> findByBoardIdOrderByDisplayOrderAsc(Long boardId);

    /**
     * Find all PRs for a board with a specific status
     */
    List<BoardPullRequest> findByBoardIdAndBoardStatusOrderByDisplayOrderAsc(Long boardId, BoardStatus status);

    /**
     * Find a specific PR on a board
     */
    Optional<BoardPullRequest> findByBoardIdAndRepositoryAndPrNumber(
            Long boardId,
            String repository,
            Integer prNumber
    );

    /**
     * Check if a PR exists on a board
     */
    boolean existsByBoardIdAndRepositoryAndPrNumber(
            Long boardId,
            String repository,
            Integer prNumber
    );

    /**
     * Delete all PRs for a board
     */
    void deleteByBoardId(Long boardId);

    /**
     * Count PRs by board and status
     */
    @Query("SELECT COUNT(bpr) FROM BoardPullRequest bpr WHERE bpr.boardId = :boardId AND bpr.boardStatus = :status")
    long countByBoardIdAndStatus(@Param("boardId") Long boardId, @Param("status") BoardStatus status);

    /**
     * Get the maximum display order for a board and status
     */
    @Query("SELECT COALESCE(MAX(bpr.displayOrder), -1) FROM BoardPullRequest bpr WHERE bpr.boardId = :boardId AND bpr.boardStatus = :status")
    Integer getMaxDisplayOrder(@Param("boardId") Long boardId, @Param("status") BoardStatus status);
}
