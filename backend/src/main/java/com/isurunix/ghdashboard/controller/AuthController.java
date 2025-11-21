package com.isurunix.ghdashboard.controller;

import com.isurunix.ghdashboard.dto.TokenSetupRequest;
import com.isurunix.ghdashboard.dto.TokenValidationResponse;
import com.isurunix.ghdashboard.service.AuthService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
@Slf4j
@Tag(name = "Authentication", description = "Authentication management endpoints")
public class AuthController {

    private final AuthService authService;

    @PostMapping("/setup")
    @Operation(summary = "Setup GitHub authentication", description = "Configure GitHub Personal Access Token for the application")
    @ApiResponses(value = {
            @ApiResponse(responseCode = "200", description = "Token setup successful"),
            @ApiResponse(responseCode = "400", description = "Invalid token format"),
            @ApiResponse(responseCode = "409", description = "User already configured")
    })
    public ResponseEntity<TokenValidationResponse> setupToken(@Valid @RequestBody TokenSetupRequest request) {
        log.info("POST /api/auth/setup - Setting up authentication");
        TokenValidationResponse response = authService.setupToken(request);
        return ResponseEntity.ok(response);
    }

    @GetMapping("/validate")
    @Operation(summary = "Validate authentication", description = "Check if GitHub token is configured and valid")
    @ApiResponses(value = {
            @ApiResponse(responseCode = "200", description = "Validation result returned"),
    })
    public ResponseEntity<TokenValidationResponse> validateAuth() {
        log.debug("GET /api/auth/validate - Validating authentication");
        TokenValidationResponse response = authService.validateAuth();
        return ResponseEntity.ok(response);
    }

    @DeleteMapping("/logout")
    @Operation(summary = "Logout", description = "Remove stored GitHub credentials")
    @ApiResponses(value = {
            @ApiResponse(responseCode = "204", description = "Successfully logged out"),
    })
    public ResponseEntity<Void> logout() {
        log.info("DELETE /api/auth/logout - Logging out");
        authService.logout();
        return ResponseEntity.noContent().build();
    }
}
