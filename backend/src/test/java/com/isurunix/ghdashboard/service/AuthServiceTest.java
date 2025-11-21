package com.isurunix.ghdashboard.service;

import com.isurunix.ghdashboard.client.GitHubClient;
import com.isurunix.ghdashboard.dto.GitHubUserResponse;
import com.isurunix.ghdashboard.dto.TokenSetupRequest;
import com.isurunix.ghdashboard.dto.TokenValidationResponse;
import com.isurunix.ghdashboard.exception.ApiException;
import com.isurunix.ghdashboard.model.User;
import com.isurunix.ghdashboard.repository.UserRepository;
import com.isurunix.ghdashboard.util.EncryptionUtil;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import reactor.core.publisher.Mono;

import java.util.Collections;
import java.util.List;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class AuthServiceTest {

    @Mock
    private UserRepository userRepository;

    @Mock
    private EncryptionUtil encryptionUtil;

    @Mock
    private GitHubClient gitHubClient;

    @InjectMocks
    private AuthService authService;

    private static final String TEST_TOKEN = "ghp_testtoken123";
    private static final String TEST_USERNAME = "testuser";
    private static final String ENCRYPTED_TOKEN = "encrypted_token_123";

    @BeforeEach
    void setUp() {
        // Common setup if needed
    }

    @Test
    void testSetupToken_Success() throws Exception {
        // Given
        TokenSetupRequest request = new TokenSetupRequest();
        request.setToken(TEST_TOKEN);

        GitHubUserResponse githubUser = new GitHubUserResponse();
        githubUser.setLogin(TEST_USERNAME);

        when(gitHubClient.getCurrentUser(TEST_TOKEN)).thenReturn(Mono.just(githubUser));
        when(userRepository.existsByGithubUsername(TEST_USERNAME)).thenReturn(false);
        when(encryptionUtil.encrypt(TEST_TOKEN)).thenReturn(ENCRYPTED_TOKEN);
        when(userRepository.save(any(User.class))).thenAnswer(i -> i.getArguments()[0]);

        // When
        TokenValidationResponse response = authService.setupToken(request);

        // Then
        assertTrue(response.isValid());
        assertEquals(TEST_USERNAME, response.getUsername());
        verify(userRepository).save(any(User.class));
        verify(encryptionUtil).encrypt(TEST_TOKEN);
    }

    @Test
    void testSetupToken_UserAlreadyExists() {
        // Given
        TokenSetupRequest request = new TokenSetupRequest();
        request.setToken(TEST_TOKEN);

        GitHubUserResponse githubUser = new GitHubUserResponse();
        githubUser.setLogin(TEST_USERNAME);

        when(gitHubClient.getCurrentUser(TEST_TOKEN)).thenReturn(Mono.just(githubUser));
        when(userRepository.existsByGithubUsername(TEST_USERNAME)).thenReturn(true);

        // When/Then
        assertThrows(ApiException.class, () -> authService.setupToken(request));
        verify(userRepository, never()).save(any(User.class));
    }

    @Test
    void testSetupToken_InvalidToken() {
        // Given
        TokenSetupRequest request = new TokenSetupRequest();
        request.setToken("invalid_token");

        when(gitHubClient.getCurrentUser(anyString())).thenReturn(Mono.error(new RuntimeException("Invalid token")));

        // When
        TokenValidationResponse response = authService.setupToken(request);

        // Then
        assertFalse(response.isValid());
        assertTrue(response.getMessage().contains("Failed to validate token"));
        verify(userRepository, never()).save(any(User.class));
    }

    @Test
    void testValidateAuth_Success() throws Exception {
        // Given
        User user = new User();
        user.setGithubUsername(TEST_USERNAME);
        user.setEncryptedToken(ENCRYPTED_TOKEN);

        when(userRepository.findAll()).thenReturn(List.of(user));
        when(encryptionUtil.decrypt(ENCRYPTED_TOKEN)).thenReturn(TEST_TOKEN);
        when(gitHubClient.validateToken(TEST_TOKEN)).thenReturn(Mono.just(true));

        // When
        TokenValidationResponse response = authService.validateAuth();

        // Then
        assertTrue(response.isValid());
        assertEquals(TEST_USERNAME, response.getUsername());
    }

    @Test
    void testValidateAuth_NoUser() {
        // Given
        when(userRepository.findAll()).thenReturn(Collections.emptyList());

        // When
        TokenValidationResponse response = authService.validateAuth();

        // Then
        assertFalse(response.isValid());
        assertEquals("No authentication configured", response.getMessage());
    }

    @Test
    void testValidateAuth_InvalidToken() throws Exception {
        // Given
        User user = new User();
        user.setGithubUsername(TEST_USERNAME);
        user.setEncryptedToken(ENCRYPTED_TOKEN);

        when(userRepository.findAll()).thenReturn(List.of(user));
        when(encryptionUtil.decrypt(ENCRYPTED_TOKEN)).thenReturn(TEST_TOKEN);
        when(gitHubClient.validateToken(TEST_TOKEN)).thenReturn(Mono.just(false));

        // When
        TokenValidationResponse response = authService.validateAuth();

        // Then
        assertFalse(response.isValid());
        assertTrue(response.getMessage().contains("no longer valid"));
    }

    @Test
    void testLogout() {
        // When
        authService.logout();

        // Then
        verify(userRepository).deleteAll();
    }

    @Test
    void testGetDecryptedToken_Success() throws Exception {
        // Given
        User user = new User();
        user.setEncryptedToken(ENCRYPTED_TOKEN);

        when(userRepository.findAll()).thenReturn(List.of(user));
        when(encryptionUtil.decrypt(ENCRYPTED_TOKEN)).thenReturn(TEST_TOKEN);

        // When
        String token = authService.getDecryptedToken();

        // Then
        assertEquals(TEST_TOKEN, token);
    }

    @Test
    void testGetDecryptedToken_NoUser() {
        // Given
        when(userRepository.findAll()).thenReturn(Collections.emptyList());

        // When/Then
        assertThrows(ApiException.class, () -> authService.getDecryptedToken());
    }

    @Test
    void testIsAuthenticated_True() {
        // Given
        when(userRepository.count()).thenReturn(1L);

        // When
        boolean result = authService.isAuthenticated();

        // Then
        assertTrue(result);
    }

    @Test
    void testIsAuthenticated_False() {
        // Given
        when(userRepository.count()).thenReturn(0L);

        // When
        boolean result = authService.isAuthenticated();

        // Then
        assertFalse(result);
    }
}
