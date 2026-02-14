package com.isurunix.ghdashboard.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Schema(description = "Count of pull requests for a given status")
public class StatusCountDTO {

    @Schema(description = "Board status value", example = "IN_REVIEW")
    private String status;

    @Schema(description = "Number of PRs with this status", example = "5")
    private Long count;
}
