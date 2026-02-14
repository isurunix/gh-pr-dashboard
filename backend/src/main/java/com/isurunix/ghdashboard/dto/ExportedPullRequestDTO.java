package com.isurunix.ghdashboard.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Schema(description = "Exported pull request data")
public class ExportedPullRequestDTO {

    @Schema(description = "GitHub repository in owner/repo format", example = "facebook/react")
    private String repository;

    @Schema(description = "GitHub pull request number", example = "42")
    private Integer prNumber;

    @Schema(description = "Board status", example = "IN_REVIEW")
    private String boardStatus;

    @Schema(description = "Display order within the column", example = "0")
    private Integer displayOrder;

    @Schema(description = "Timestamp when PR was added to the board")
    private LocalDateTime addedAt;
}
