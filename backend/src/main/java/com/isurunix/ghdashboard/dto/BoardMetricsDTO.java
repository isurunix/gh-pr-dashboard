package com.isurunix.ghdashboard.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Schema(description = "Metrics for a specific board")
public class BoardMetricsDTO {

    @Schema(description = "Board ID", example = "1")
    private Long boardId;

    @Schema(description = "Board name", example = "Sprint 42")
    private String boardName;

    @Schema(description = "Total PRs on this board", example = "8")
    private Long totalPRs;

    @Schema(description = "PR counts grouped by status")
    private List<StatusCountDTO> statusCounts;

    @Schema(description = "Percentage of PRs in DONE status", example = "62.5")
    private Double completionPercentage;
}
