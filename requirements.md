# GitHub Pull Requests Dashboard

This document contains the requirement for web based GitHub Pull Request dashboard that is aimed at helping code reviewers to manage requested reviews easily.

## Functional Requirements

1. As a user I should be able to access all pull requests that are pending reviews from me.
2. As a user I should be able to authenticate with GitHub using a personal access token
3. As a user I need to be able to create kanban boards for group of PRs related to a single feature or an epic so I can track my progress for that epic/feature via that board
4. As a user my dashboard should show a highlevel overview of no. of PRs pending reviews, no. of PRs in progress and completion progress for selected dashboards
5. Kanban boards should be refreshed automatically and also when I trigger a refresh for the board so it correctly represent the status of the PR in GitHub

## Non Functional Requirements

1. Must use React for frontend
2. Must use TypeScript
3. For any persistent data requirements use SQLLite
4. Must use Java 21 and SpringBoot for backend
5. Any backend API should be documented wit OpenAPI/Swagger
6. Frontend must support independent testing must be run indenependently using mocks

## Supported Documents
1. GitHub API Docs: https://docs.github.com/en/rest



