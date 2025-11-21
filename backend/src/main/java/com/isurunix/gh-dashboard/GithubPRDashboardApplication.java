package com.isurunix.ghdashboard;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.scheduling.annotation.EnableScheduling;

@SpringBootApplication
@EnableScheduling
public class GithubPRDashboardApplication {

    public static void main(String[] args) {
        SpringApplication.run(GithubPRDashboardApplication.class, args);
    }
}
