package com.isurunix.ghdashboard.dto;

import com.isurunix.ghdashboard.model.BoardStatus;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;
import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class BoardDTO {

    private Long id;
    private String name;
    private String description;
    private Integer position;
    private String color;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
    private List<BoardPullRequestDTO> pullRequests;
}
