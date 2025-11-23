package com.isurunix.ghdashboard.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotEmpty;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Schema(description = "Request to import boards from exported JSON data")
public class ImportRequestDTO {

    @Schema(description = "List of boards to import", requiredMode = Schema.RequiredMode.REQUIRED)
    @NotEmpty(message = "Boards list cannot be empty")
    @Valid
    private List<ExportedBoardDTO> boards;

    @Schema(description = "Whether to overwrite existing boards with same name", example = "false", defaultValue = "false")
    private boolean overwriteExisting = false;
}
