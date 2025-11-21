package com.isurunix.ghdashboard.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class TokenValidationResponse {

    private boolean valid;
    private String message;
    private String username;

    public static TokenValidationResponse success(String username) {
        return new TokenValidationResponse(true, "Token is valid", username);
    }

    public static TokenValidationResponse failure(String message) {
        return new TokenValidationResponse(false, message, null);
    }
}
