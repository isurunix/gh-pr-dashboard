package com.isurunix.ghdashboard.dto;

import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class GitHubUserResponse {

    private String login;
    
    private Long id;
    
    @JsonProperty("avatar_url")
    private String avatarUrl;
    
    private String name;
    
    private String email;
    
    private String bio;
    
    @JsonProperty("public_repos")
    private Integer publicRepos;
    
    @JsonProperty("created_at")
    private String createdAt;
}
