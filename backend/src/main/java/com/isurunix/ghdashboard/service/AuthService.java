package com.isurunix.ghdashboard.service;

import com.isurunix.ghdashboard.client.GitHubClient;
import com.isurunix.ghdashboard.dto.GitHubUserResponse;
import com.isurunix.ghdashboard.dto.TokenSetupRequest;
import com.isurunix.ghdashboard.dto.TokenValidationResponse;
import com.isurunix.ghdashboard.exception.ApiException;
import com.isurunix.ghdashboard.model.User;
import com.isurunix.ghdashboard.repository.UserRepository;
import com.isurunix.ghdashboard.util.EncryptionUtil;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
@Slf4j
public class AuthService {

    private final UserRepository userRepository;
    private final EncryptionUtil encryptionUtil;
    private final GitHubClient gitHubClient;

    /**
     * Setup initial authentication with GitHub token
     * @param request TokenSetupRequest containing GitHub PAT
     * @return TokenValidationResponse with setup result
     */
    @Transactional
    public TokenValidationResponse setupToken(TokenSetupRequest request) {
        log.info("Setting up GitHub token");
        
        // Validate token with GitHub API
        GitHubUserResponse githubUser;
        try {
            githubUser = gitHubClient.getCurrentUser(request.getToken())
                    .block();
            
            if (githubUser == null || githubUser.getLogin() == null) {
                log.error("Failed to fetch GitHub user information");
                return TokenValidationResponse.failure("Invalid GitHub token");
            }
        } catch (Exception e) {
            log.error("Error validating GitHub token", e);
            return TokenValidationResponse.failure("Failed to validate token: " + e.getMessage());
        }

        // Check if user already exists
        if (userRepository.existsByGithubUsername(githubUser.getLogin())) {
            log.warn("User already exists: {}", githubUser.getLogin());
            throw new ApiException(HttpStatus.CONFLICT, "User already configured. Please logout first.");
        }

        // Encrypt and store token
        try {
            String encryptedToken = encryptionUtil.encrypt(request.getToken());
            
            User user = new User();
            user.setGithubUsername(githubUser.getLogin());
            user.setEncryptedToken(encryptedToken);
            
            userRepository.save(user);
            log.info("Successfully saved user: {}", githubUser.getLogin());
            
            return TokenValidationResponse.success(githubUser.getLogin());
        } catch (Exception e) {
            log.error("Error encrypting or saving token", e);
            throw new ApiException(HttpStatus.INTERNAL_SERVER_ERROR, "Failed to save token");
        }
    }

    /**
     * Validate if authentication is configured
     * @return TokenValidationResponse with current auth status
     */
    @Transactional(readOnly = true)
    public TokenValidationResponse validateAuth() {
        log.debug("Validating authentication");
        
        User user = userRepository.findAll().stream()
                .findFirst()
                .orElse(null);

        if (user == null) {
            log.debug("No user configured");
            return TokenValidationResponse.failure("No authentication configured");
        }

        // Decrypt and validate token with GitHub
        try {
            String decryptedToken = encryptionUtil.decrypt(user.getEncryptedToken());
            Boolean isValid = gitHubClient.validateToken(decryptedToken).block();
            
            if (Boolean.TRUE.equals(isValid)) {
                log.debug("Token is valid for user: {}", user.getGithubUsername());
                return TokenValidationResponse.success(user.getGithubUsername());
            } else {
                log.warn("Token is invalid for user: {}", user.getGithubUsername());
                return TokenValidationResponse.failure("Token is no longer valid");
            }
        } catch (Exception e) {
            log.error("Error validating token", e);
            return TokenValidationResponse.failure("Failed to validate token");
        }
    }

    /**
     * Logout and remove stored credentials
     */
    @Transactional
    public void logout() {
        log.info("Logging out user");
        userRepository.deleteAll();
        log.info("Successfully logged out");
    }

    /**
     * Get the decrypted GitHub token for API calls
     * @return Decrypted GitHub PAT
     */
    @Transactional(readOnly = true)
    public String getDecryptedToken() {
        User user = userRepository.findAll().stream()
                .findFirst()
                .orElseThrow(() -> new ApiException(HttpStatus.UNAUTHORIZED, "No authentication configured"));

        try {
            return encryptionUtil.decrypt(user.getEncryptedToken());
        } catch (Exception e) {
            log.error("Error decrypting token", e);
            throw new ApiException(HttpStatus.INTERNAL_SERVER_ERROR, "Failed to decrypt token");
        }
    }

    /**
     * Check if authentication is configured
     * @return true if user exists
     */
    @Transactional(readOnly = true)
    public boolean isAuthenticated() {
        return userRepository.count() > 0;
    }
}
