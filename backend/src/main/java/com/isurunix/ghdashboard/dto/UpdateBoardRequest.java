package com.isurunix.ghdashboard.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Schema(description = "Request to update board properties")
public class UpdateBoardRequest {

    @Schema(description = "Updated board name", example = "Sprint 2025-Q2")
    @Size(min = 1, max = 100, message = "Board name must be between 1 and 100 characters")
    private String name;

    @Schema(description = "Updated board description", example = "Tracking PRs for Q2 2025 sprint")
    @Size(max = 500, message = "Description must not exceed 500 characters")
    private String description;

    @Schema(description = "Updated display position", example = "1")
    private Integer position;

    @Schema(description = "Updated board color in hex format", example = "#10B981")
    @Pattern(regexp = "^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$", message = "Color must be a valid hex color code")
    private String color;
}
