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
@Schema(description = "Exported board data")
public class ExportedBoardDTO {

    @Schema(description = "Board name", example = "Sprint 42")
    private String name;

    @Schema(description = "Board description", example = "Current sprint PRs")
    private String description;

    @Schema(description = "Display position", example = "0")
    private Integer position;

    @Schema(description = "Board color in hex format", example = "#3b82f6")
    private String color;

    @Schema(description = "Original creation timestamp")
    private LocalDateTime createdAt;

    @Schema(description = "Pull requests on this board")
    private List<ExportedPullRequestDTO> pullRequests;
}
