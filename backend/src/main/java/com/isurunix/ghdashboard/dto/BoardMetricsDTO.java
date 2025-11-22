package com.isurunix.ghdashboard.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class BoardMetricsDTO {

    private Long boardId;
    private String boardName;
    private Long totalPRs;
    private List<StatusCountDTO> statusCounts;
    private Double completionPercentage;
}
