package com.isurunix.ghdashboard.model;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Entity
@Table(
    name = "board_pull_requests",
    indexes = {
        @Index(name = "idx_board_id", columnList = "board_id"),
        @Index(name = "idx_repository_pr", columnList = "repository, pr_number")
    },
    uniqueConstraints = {
        @UniqueConstraint(columnNames = {"board_id", "repository", "pr_number"})
    }
)
@Data
@NoArgsConstructor
@AllArgsConstructor
public class BoardPullRequest {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "board_id", nullable = false)
    private Long boardId;

    @Column(nullable = false, length = 200)
    private String repository;

    @Column(name = "pr_number", nullable = false)
    private Integer prNumber;

    @Enumerated(EnumType.STRING)
    @Column(name = "board_status", nullable = false, length = 20)
    private BoardStatus boardStatus = BoardStatus.TODO;

    @Column(name = "display_order", nullable = false)
    private Integer displayOrder = 0;

    @Column(name = "added_at", nullable = false, updatable = false)
    private LocalDateTime addedAt;

    @PrePersist
    protected void onCreate() {
        addedAt = LocalDateTime.now();
    }
}
