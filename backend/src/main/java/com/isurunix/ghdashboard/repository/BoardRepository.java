package com.isurunix.ghdashboard.repository;

import com.isurunix.ghdashboard.model.Board;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface BoardRepository extends JpaRepository<Board, Long> {

    /**
     * Find all boards ordered by position
     */
    List<Board> findAllByOrderByPositionAsc();

    /**
     * Check if a board with the given name exists
     */
    boolean existsByName(String name);
}
