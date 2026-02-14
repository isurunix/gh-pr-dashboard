package com.isurunix.ghdashboard.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.ArrayList;
import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Schema(description = "Result of an import operation")
public class ImportResultDTO {

    @Schema(description = "Total number of boards in the import data", example = "3")
    private int totalBoards;

    @Schema(description = "Number of boards successfully imported", example = "2")
    private int importedBoards;

    @Schema(description = "Number of boards skipped (already exist)", example = "1")
    private int skippedBoards;

    @Schema(description = "Number of boards that failed to import", example = "0")
    private int failedBoards;

    @Schema(description = "List of error messages")
    private List<String> errors = new ArrayList<>();

    @Schema(description = "List of warning messages")
    private List<String> warnings = new ArrayList<>();

    public void addError(String error) {
        if (errors == null) {
            errors = new ArrayList<>();
        }
        errors.add(error);
    }

    public void addWarning(String warning) {
        if (warnings == null) {
            warnings = new ArrayList<>();
        }
        warnings.add(warning);
    }
}
