package com.isurunix.ghdashboard.dto;

import com.isurunix.ghdashboard.model.BoardStatus;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class UpdatePRStatusRequest {

    @NotBlank(message = "Repository is required")
    private String repository;

    @NotNull(message = "PR number is required")
    private Integer prNumber;

    @NotNull(message = "Board status is required")
    private BoardStatus boardStatus;

    private Integer displayOrder;
}
