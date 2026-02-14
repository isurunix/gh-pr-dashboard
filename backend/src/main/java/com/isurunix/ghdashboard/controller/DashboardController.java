package com.isurunix.ghdashboard.controller;

import com.isurunix.ghdashboard.dto.BoardMetricsDTO;
import com.isurunix.ghdashboard.dto.DashboardMetricsDTO;
import com.isurunix.ghdashboard.service.DashboardService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/dashboard")
@RequiredArgsConstructor
@Slf4j
@Tag(name = "Dashboard", description = "Dashboard metrics endpoints")
public class DashboardController {

    private final DashboardService dashboardService;

    @GetMapping("/metrics")
    @Operation(summary = "Get overall metrics", description = "Get overall dashboard metrics across all boards")
    @ApiResponses(value = {
            @ApiResponse(responseCode = "200", description = "Successfully retrieved metrics")
    })
    public ResponseEntity<DashboardMetricsDTO> getOverallMetrics() {
        log.debug("GET /api/dashboard/metrics - Fetching overall metrics");
        return ResponseEntity.ok(dashboardService.getOverallMetrics());
    }

    @GetMapping("/boards/{id}/metrics")
    @Operation(summary = "Get board metrics", description = "Get metrics for a specific board")
    @ApiResponses(value = {
            @ApiResponse(responseCode = "200", description = "Successfully retrieved board metrics"),
            @ApiResponse(responseCode = "404", description = "Board not found")
    })
    public ResponseEntity<BoardMetricsDTO> getBoardMetrics(
            @Parameter(description = "Board ID", example = "1") @PathVariable Long id) {
        log.debug("GET /api/dashboard/boards/{}/metrics - Fetching board metrics", id);
        return ResponseEntity.ok(dashboardService.getBoardMetrics(id));
    }
}
