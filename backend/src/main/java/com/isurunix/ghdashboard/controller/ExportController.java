package com.isurunix.ghdashboard.controller;

import com.isurunix.ghdashboard.dto.ExportDataDTO;
import com.isurunix.ghdashboard.dto.ImportRequestDTO;
import com.isurunix.ghdashboard.dto.ImportResultDTO;
import com.isurunix.ghdashboard.service.ExportService;
import com.isurunix.ghdashboard.service.ImportService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
@Slf4j
@Tag(name = "Export/Import", description = "Data export and import endpoints")
public class ExportController {

    private final ExportService exportService;
    private final ImportService importService;

    @GetMapping("/export/boards")
    @Operation(summary = "Export all boards", description = "Export all boards with their pull requests to JSON")
    @ApiResponses(value = {
            @ApiResponse(responseCode = "200", description = "Successfully exported all boards")
    })
    public ResponseEntity<ExportDataDTO> exportAllBoards() {
        log.debug("GET /api/export/boards - Exporting all boards");
        return ResponseEntity.ok(exportService.exportAllBoards());
    }

    @GetMapping("/export/boards/{id}")
    @Operation(summary = "Export specific board", description = "Export a specific board with its pull requests to JSON")
    @ApiResponses(value = {
            @ApiResponse(responseCode = "200", description = "Successfully exported board"),
            @ApiResponse(responseCode = "404", description = "Board not found")
    })
    public ResponseEntity<ExportDataDTO> exportBoard(
            @Parameter(description = "Board ID", example = "1") @PathVariable Long id) {
        log.debug("GET /api/export/boards/{} - Exporting board", id);
        return ResponseEntity.ok(exportService.exportBoard(id));
    }

    @PostMapping("/import/boards")
    @Operation(summary = "Import boards", description = "Import boards from JSON data")
    @ApiResponses(value = {
            @ApiResponse(responseCode = "200", description = "Import completed (check result for details)"),
            @ApiResponse(responseCode = "400", description = "Invalid import data")
    })
    public ResponseEntity<ImportResultDTO> importBoards(@Valid @RequestBody ImportRequestDTO request) {
        log.debug("POST /api/import/boards - Importing {} boards, overwrite: {}",
                request.getBoards().size(), request.isOverwriteExisting());

        // Validate import data first
        ImportResultDTO validationResult = importService.validateImport(request.getBoards());
        if (!validationResult.getErrors().isEmpty()) {
            log.warn("Import validation failed with {} errors", validationResult.getErrors().size());
            return ResponseEntity.badRequest().body(validationResult);
        }

        // Perform import
        ImportResultDTO result = importService.importBoards(request.getBoards(), request.isOverwriteExisting());
        return ResponseEntity.ok(result);
    }

    @PostMapping("/import/boards/validate")
    @Operation(summary = "Validate import data", description = "Validate import data without performing the import")
    @ApiResponses(value = {
            @ApiResponse(responseCode = "200", description = "Validation completed (check result for errors/warnings)")
    })
    public ResponseEntity<ImportResultDTO> validateImport(@Valid @RequestBody ImportRequestDTO request) {
        log.debug("POST /api/import/boards/validate - Validating {} boards", request.getBoards().size());
        ImportResultDTO result = importService.validateImport(request.getBoards());
        return ResponseEntity.ok(result);
    }
}
