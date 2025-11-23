package com.isurunix.ghdashboard.dto;

import com.isurunix.ghdashboard.model.BoardStatus;
import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Schema(description = "Request to add a pull request to a board")
public class AddPRRequest {

    @Schema(description = "GitHub repository in owner/repo format", example = "facebook/react", requiredMode = Schema.RequiredMode.REQUIRED)
    @NotBlank(message = "Repository is required (format: owner/repo)")
    private String repository;

    @Schema(description = "Pull request number", example = "123", requiredMode = Schema.RequiredMode.REQUIRED)
    @NotNull(message = "PR number is required")
    @Positive(message = "PR number must be positive")
    private Integer prNumber;

    @Schema(description = "Initial board status", example = "TODO", defaultValue = "TODO")
    private BoardStatus boardStatus = BoardStatus.TODO;
}
