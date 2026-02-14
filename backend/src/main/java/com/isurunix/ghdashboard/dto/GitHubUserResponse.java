package com.isurunix.ghdashboard.dto;

import com.fasterxml.jackson.annotation.JsonProperty;
import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Schema(description = "GitHub user information from the GitHub API")
public class GitHubUserResponse {

    @Schema(description = "GitHub username", example = "octocat")
    private String login;

    @Schema(description = "GitHub user ID", example = "1")
    private Long id;

    @JsonProperty("avatar_url")
    @Schema(description = "URL to the user's avatar image")
    private String avatarUrl;

    @Schema(description = "User's display name", example = "The Octocat")
    private String name;

    @Schema(description = "User's email address", example = "octocat@github.com")
    private String email;

    @Schema(description = "User's bio")
    private String bio;

    @JsonProperty("public_repos")
    @Schema(description = "Number of public repositories", example = "8")
    private Integer publicRepos;

    @JsonProperty("created_at")
    @Schema(description = "Account creation date", example = "2011-01-25T18:44:36Z")
    private String createdAt;
}
