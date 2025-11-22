package com.isurunix.ghdashboard.dto;

import com.isurunix.ghdashboard.model.BoardStatus;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class BoardPullRequestDTO {

    private Long id;
    private Long boardId;
    private String repository;
    private Integer prNumber;
    private BoardStatus boardStatus;
    private Integer displayOrder;
    private LocalDateTime addedAt;
}
