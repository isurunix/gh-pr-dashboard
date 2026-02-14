package com.isurunix.ghdashboard.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;
import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Schema(description = "Board with its pull requests")
public class BoardDTO {

    @Schema(description = "Board ID", example = "1")
    private Long id;

    @Schema(description = "Board name", example = "Sprint 42")
    private String name;

    @Schema(description = "Board description", example = "Current sprint PRs for review")
    private String description;

    @Schema(description = "Display position (lower = higher priority)", example = "0")
    private Integer position;

    @Schema(description = "Board color in hex format", example = "#3b82f6")
    private String color;

    @Schema(description = "Board creation timestamp")
    private LocalDateTime createdAt;

    @Schema(description = "Last update timestamp")
    private LocalDateTime updatedAt;

    @Schema(description = "Pull requests assigned to this board")
    private List<BoardPullRequestDTO> pullRequests;
}
