package com.isurunix.ghdashboard.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Schema(description = "Overall dashboard metrics across all boards")
public class DashboardMetricsDTO {

    @Schema(description = "Total number of pull requests across all boards", example = "24")
    private Long totalPRs;

    @Schema(description = "Total number of boards", example = "3")
    private Long totalBoards;

    @Schema(description = "PR counts grouped by status")
    private List<StatusCountDTO> overallStatusCounts;

    @Schema(description = "Per-board metrics breakdown")
    private List<BoardMetricsDTO> boardMetrics;
}
