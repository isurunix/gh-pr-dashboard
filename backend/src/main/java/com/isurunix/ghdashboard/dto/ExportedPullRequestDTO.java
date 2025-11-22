package com.isurunix.ghdashboard.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class ExportedPullRequestDTO {

    private String repository;
    private Integer prNumber;
    private String boardStatus;
    private Integer displayOrder;
    private LocalDateTime addedAt;
}
