package com.isurunix.ghdashboard.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Schema(description = "Request to create a new board")
public class CreateBoardRequest {

    @Schema(description = "Board name", example = "Sprint 2025-Q1", requiredMode = Schema.RequiredMode.REQUIRED)
    @NotBlank(message = "Board name is required")
    @Size(min = 1, max = 100, message = "Board name must be between 1 and 100 characters")
    private String name;

    @Schema(description = "Board description", example = "Tracking PRs for Q1 2025 sprint")
    @Size(max = 500, message = "Description must not exceed 500 characters")
    private String description;

    @Schema(description = "Display position for ordering boards", example = "0")
    private Integer position;

    @Schema(description = "Board color in hex format", example = "#3B82F6")
    @Pattern(regexp = "^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$", message = "Color must be a valid hex color code")
    private String color;
}
