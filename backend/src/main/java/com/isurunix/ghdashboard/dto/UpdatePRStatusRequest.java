package com.isurunix.ghdashboard.dto;

import com.isurunix.ghdashboard.model.BoardStatus;
import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Schema(description = "Request to update pull request status and order")
public class UpdatePRStatusRequest {

    @Schema(description = "GitHub repository in owner/repo format", example = "facebook/react", requiredMode = Schema.RequiredMode.REQUIRED)
    @NotBlank(message = "Repository is required")
    private String repository;

    @Schema(description = "Pull request number", example = "123", requiredMode = Schema.RequiredMode.REQUIRED)
    @NotNull(message = "PR number is required")
    private Integer prNumber;

    @Schema(description = "New board status", example = "IN_PROGRESS", requiredMode = Schema.RequiredMode.REQUIRED)
    @NotNull(message = "Board status is required")
    private BoardStatus boardStatus;

    @Schema(description = "Display order within the status column", example = "0")
    private Integer displayOrder;
}
