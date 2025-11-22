package com.isurunix.ghdashboard.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;
import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class ExportedBoardDTO {

    private String name;
    private String description;
    private Integer position;
    private String color;
    private LocalDateTime createdAt;
    private List<ExportedPullRequestDTO> pullRequests;
}
