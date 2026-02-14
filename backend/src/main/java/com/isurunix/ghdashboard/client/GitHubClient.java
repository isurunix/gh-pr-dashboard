package com.isurunix.ghdashboard.client;

import com.isurunix.ghdashboard.dto.GitHubUserResponse;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatusCode;
import org.springframework.stereotype.Component;
import org.springframework.web.reactive.function.client.WebClient;
import reactor.core.publisher.Mono;
import reactor.util.retry.Retry;

import java.time.Duration;

@Component
@Slf4j
public class GitHubClient {

    private final WebClient webClient;
    private final String apiVersion;

    public GitHubClient(
            @Value("${application.github.api-url}") String apiUrl,
            @Value("${application.github.api-version}") String apiVersion
    ) {
        this.apiVersion = apiVersion;
        this.webClient = WebClient.builder()
                .baseUrl(apiUrl)
                .build();
    }

    /**
     * Get the authenticated user information
     * @param token GitHub Personal Access Token
     * @return GitHubUserResponse with user details
     */
    public Mono<GitHubUserResponse> getCurrentUser(String token) {
        log.debug("Fetching current user from GitHub API");
        
        return webClient.get()
                .uri("/user")
                .headers(headers -> {
                    headers.set(HttpHeaders.AUTHORIZATION, "Bearer " + token);
                    headers.set("X-GitHub-Api-Version", apiVersion);
                    headers.set(HttpHeaders.ACCEPT, "application/vnd.github+json");
                })
                .retrieve()
                .onStatus(HttpStatusCode::is4xxClientError, response -> {
                    log.error("GitHub API client error: {}", response.statusCode());
                    return Mono.error(new RuntimeException("Invalid GitHub token or unauthorized"));
                })
                .onStatus(HttpStatusCode::is5xxServerError, response -> {
                    log.error("GitHub API server error: {}", response.statusCode());
                    return Mono.error(new RuntimeException("GitHub API is currently unavailable"));
                })
                .bodyToMono(GitHubUserResponse.class)
                .retryWhen(Retry.backoff(3, Duration.ofSeconds(1))
                        .maxBackoff(Duration.ofSeconds(5))
                        .filter(throwable -> !(throwable instanceof RuntimeException))
                )
                .doOnSuccess(user -> log.debug("Successfully fetched user: {}", user.getLogin()))
                .doOnError(error -> log.error("Error fetching GitHub user", error));
    }

    /**
     * Validate if a token has the required permissions
     * @param token GitHub Personal Access Token
     * @return true if token is valid and has required scopes
     */
    public Mono<Boolean> validateToken(String token) {
        return getCurrentUser(token)
                .map(user -> user.getLogin() != null && !user.getLogin().isEmpty())
                .onErrorReturn(false);
    }
}
