package com.isurunix.ghdashboard.config;

import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.info.Contact;
import io.swagger.v3.oas.models.info.Info;
import io.swagger.v3.oas.models.info.License;
import io.swagger.v3.oas.models.servers.Server;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import java.util.List;

/**
 * OpenAPI/Swagger configuration for the GitHub PR Dashboard API.
 */
@Configuration
public class OpenApiConfig {

    @Bean
    public OpenAPI customOpenAPI() {
        return new OpenAPI()
                .info(new Info()
                        .title("GitHub PR Dashboard API")
                        .description("REST API for managing GitHub pull request reviews with customizable kanban boards. "
                                + "This API manages board configurations stored in SQLite. "
                                + "GitHub API integration is handled directly by the frontend using a Personal Access Token (PAT).")
                        .version("1.0.0")
                        .contact(new Contact()
                                .name("GitHub PR Dashboard"))
                        .license(new License()
                                .name("MIT")))
                .servers(List.of(
                        new Server().url("http://localhost:8080").description("Local development"),
                        new Server().url("http://localhost:3000").description("Docker (via nginx proxy)")
                ));
    }
}
