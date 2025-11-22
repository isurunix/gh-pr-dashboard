package com.isurunix.ghdashboard.dto;

import com.isurunix.ghdashboard.model.BoardStatus;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class AddPRRequest {

    @NotBlank(message = "Repository is required (format: owner/repo)")
    private String repository;

    @NotNull(message = "PR number is required")
    @Positive(message = "PR number must be positive")
    private Integer prNumber;

    private BoardStatus boardStatus = BoardStatus.TODO;
}
