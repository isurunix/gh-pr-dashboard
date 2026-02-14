package com.isurunix.ghdashboard.dto;

import com.isurunix.ghdashboard.model.BoardStatus;
import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Schema(description = "Pull request assigned to a board")
public class BoardPullRequestDTO {

    @Schema(description = "Pull request record ID", example = "1")
    private Long id;

    @Schema(description = "Board ID this PR belongs to", example = "1")
    private Long boardId;

    @Schema(description = "GitHub repository in owner/repo format", example = "facebook/react")
    private String repository;

    @Schema(description = "GitHub pull request number", example = "42")
    private Integer prNumber;

    @Schema(description = "Current workflow status on the board", example = "IN_REVIEW")
    private BoardStatus boardStatus;

    @Schema(description = "Display order within the status column", example = "0")
    private Integer displayOrder;

    @Schema(description = "Timestamp when PR was added to the board")
    private LocalDateTime addedAt;
}
