package com.isurunix.ghdashboard.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class DashboardMetricsDTO {

    private Long totalPRs;
    private Long totalBoards;
    private List<StatusCountDTO> overallStatusCounts;
    private List<BoardMetricsDTO> boardMetrics;
}
