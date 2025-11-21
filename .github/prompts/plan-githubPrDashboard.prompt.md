# Plan: GitHub PR Dashboard Application (Final)

A dockerized single-user web application for managing GitHub PR reviews locally. Features auto-discovery of review requests across repositories with allowlist filtering, customizable kanban boards with user notes, automatic 15-minute PR metadata sync (per-board override), and JSON export for backup alongside Docker volume persistence.

## Steps

1. **Initialize project structure and Docker setup** - Create monorepo with `frontend/`, `backend/`, and `docker/` directories; add `Dockerfile` for each service with multi-stage builds; configure `docker-compose.yml` with backend (port 8080), frontend (port 3000), SQLite volume mount at `./data:/app/data`, and health checks; initialize Git with `.gitignore` and environment templates (`.env.example` for GitHub PAT).

2. **Build backend core: authentication and GitHub client** - Implement `GitHubClient` (WebClient with rate limiting, ETag caching, error handling), create SQLite schema with `users` (single row, encrypted PAT), `repositories` (auto-discovered, allowlist flag), develop `AuthController` (`POST /api/auth/setup`, `GET /api/auth/validate`), and `RepositoryController` (`GET /api/repositories`, `PATCH /api/repositories/{id}/filter`) with Spring Security encryption for PAT storage.

3. **Implement PR sync service with metadata refresh** - Create entities: `PullRequest` (github_id, repo_id, number, title, state, author, url, last_synced), `BoardPullRequest` (board_id, pr_id, column_name, position, user_notes); implement `PullRequestSyncService` to fetch via GitHub Search API and update metadata only (preserve user notes/columns); add `@Scheduled` task with global 15-min default and per-board override; expose `POST /api/sync/manual` with 30-second cooldown via Redis or in-memory cache.

4. **Develop kanban board management** - Create entities: `boards` (id, name, description, refresh_interval_minutes), `board_columns` (board_id, name, display_order), `board_pull_requests` (junction with user data); implement `BoardService` with CRUD operations, PR assignment/reordering with optimistic locking, and column customization; build REST API: `BoardController` (`GET /api/boards`, `POST /api/boards`, `PUT /api/boards/{id}/prs/{prId}`, `POST /api/boards/{id}/refresh`) with OpenAPI annotations.

5. **Build React frontend with filtering and metrics** - Implement `AuthSetup` component (PAT input, validation), `Dashboard` page (metrics cards: pending PRs, in-progress, completion % per selected boards), `KanbanBoard` component (dnd-kit for drag-and-drop, editable notes, custom columns), `RepositoriesSettings` (allowlist management with Select All checkbox, refresh interval config), use React Query for API state management, Zustand for UI state, configure MSW handlers for all endpoints, and add Vitest tests with >80% coverage.

6. **Add documentation, export, and deployment** - Integrate SpringDoc OpenAPI 3, implement `ExportController` (`GET /api/export/boards` returns JSON, `POST /api/import/boards` restores), write backend tests (JUnit, Mockito, @SpringBootTest with H2 for repositories), frontend tests (Vitest, RTL, MSW), create `README.md` with quick start (`docker-compose up`, navigate to `localhost:3000`, enter PAT), deployment guide (volume backup instructions), and API documentation link (`localhost:8080/swagger-ui.html`).

## Task List

### **Phase 1: Foundation & Setup (Week 1)**

**Project Setup**
- [ ] Create root directory structure (`frontend/`, `backend/`, `docker/`, `data/`)
- [ ] Initialize Git repository with `.gitignore` (node_modules, target, *.db, .env)
- [ ] Create `README.md` with project overview
- [ ] Add `LICENSE` file (if applicable)

**Backend Bootstrap**
- [ ] Initialize Spring Boot project (Java 21, Spring Boot 3.2+, dependencies: Web, Data JPA, Security, Validation)
- [ ] Configure `pom.xml` with SpringDoc OpenAPI, SQLite JDBC, Lombok, MapStruct
- [ ] Set up `application.yml` (server port 8080, SQLite datasource, JPA config)
- [ ] Create base package structure (`controller/`, `service/`, `repository/`, `model/`, `dto/`, `config/`, `exception/`, `client/`)
- [ ] Implement global exception handler and error response DTOs
- [ ] Configure CORS for frontend origin (http://localhost:3000)

**Frontend Bootstrap**
- [ ] Initialize Vite + React + TypeScript project
- [ ] Configure `package.json` with dependencies (React Query, Zustand, dnd-kit, Axios, MSW)
- [ ] Add UI library (Material-UI or Shadcn/ui)
- [ ] Set up folder structure (`components/`, `services/`, `hooks/`, `store/`, `types/`, `mocks/`, `utils/`)
- [ ] Configure environment variables (`.env.development`, `.env.production`)
- [ ] Set up Vitest and React Testing Library
- [ ] Configure MSW handlers structure

**Docker Configuration**
- [ ] Create `backend/Dockerfile` (multi-stage: build with Maven, run with JRE 21)
- [ ] Create `frontend/Dockerfile` (multi-stage: build with Node, serve with nginx)
- [ ] Create `docker-compose.yml` (backend, frontend services with networking)
- [ ] Configure volume mounts for SQLite persistence (`./data:/app/data`)
- [ ] Add health check endpoints and container health checks
- [ ] Create `.env.example` with GitHub PAT placeholder
- [ ] Test Docker build and startup

---

### **Phase 2: Authentication & GitHub Integration (Week 1-2)**

**Backend: Authentication**
- [ ] Create `User` entity (id, githubUsername, encryptedToken, createdAt, updatedAt)
- [ ] Create `UserRepository` interface
- [ ] Implement encryption utility for PAT storage (AES-256)
- [ ] Create `AuthService` with methods: saveToken, validateToken, getToken
- [ ] Create `AuthController` with endpoints: `POST /api/auth/setup`, `GET /api/auth/validate`, `DELETE /api/auth/logout`
- [ ] Create DTOs: `TokenSetupRequest`, `TokenValidationResponse`
- [ ] Add OpenAPI annotations to controller
- [ ] Write unit tests for `AuthService`
- [ ] Write integration tests for `AuthController`

**Backend: GitHub API Client**
- [ ] Create `GitHubClient` service with WebClient configuration
- [ ] Implement rate limit tracking (parse headers: X-RateLimit-Remaining, X-RateLimit-Reset)
- [ ] Implement ETag caching for conditional requests
- [ ] Add retry logic with exponential backoff
- [ ] Create methods: `getCurrentUser()`, `searchPullRequests(query)`, `getPullRequest(owner, repo, number)`, `getRepositories()`
- [ ] Create DTOs for GitHub API responses (map to domain models)
- [ ] Add error handling for 401, 403, 404, 429 responses
- [ ] Write unit tests with WireMock for GitHub API calls
- [ ] Add circuit breaker pattern (optional: Resilience4j)

**Frontend: Authentication UI**
- [ ] Create `AuthContext` and provider for global auth state
- [ ] Create `AuthSetup` component (PAT input form with validation)
- [ ] Implement `authService.ts` (API client for auth endpoints)
- [ ] Add token validation on app startup
- [ ] Create `PrivateRoute` wrapper for protected pages
- [ ] Add loading states and error messages
- [ ] Write tests for `AuthSetup` component with MSW
- [ ] Create MSW handlers for auth endpoints

---

### **Phase 3: Repository Discovery & Filtering (Week 2)**

**Backend: Repository Management**
- [ ] Create `Repository` entity (id, githubId, owner, name, fullName, isAllowlisted, lastSynced)
- [ ] Create `RepositoryRepository` interface
- [ ] Implement `RepositoryService` with methods: syncRepositories, getAllRepositories, updateAllowlist, getFilteredRepositories
- [ ] Create `RepositoryController` with endpoints: `GET /api/repositories`, `PATCH /api/repositories/{id}`, `POST /api/repositories/sync`
- [ ] Create DTOs: `RepositoryDTO`, `AllowlistUpdateRequest`
- [ ] Add scheduled job to auto-discover repositories (runs after token setup)
- [ ] Write unit tests for `RepositoryService`
- [ ] Write integration tests for `RepositoryController`

**Frontend: Repository Settings**
- [ ] Create `RepositorySettings` page component
- [ ] Implement `repositoryService.ts` (API client)
- [ ] Create `RepositoryList` component with checkboxes for allowlist
- [ ] Add "Select All" / "Deselect All" toggle buttons
- [ ] Add search/filter input for repository list
- [ ] Show sync status and last sync time
- [ ] Add manual sync button
- [ ] Write tests for `RepositorySettings` with MSW
- [ ] Create MSW handlers for repository endpoints

---

### **Phase 4: PR Synchronization (Week 2-3)**

**Backend: PR Data Model & Sync**
- [ ] Create `PullRequest` entity (id, githubId, repositoryId, number, title, state, author, htmlUrl, createdAt, updatedAt, lastSynced)
- [ ] Create `PullRequestRepository` interface with custom queries
- [ ] Implement `PullRequestSyncService` with methods: syncAllPRs, syncPRsForRepository, updatePRMetadata
- [ ] Use GitHub Search API: `is:pr is:open review-requested:@me`
- [ ] Implement incremental sync (only update changed PRs using ETag)
- [ ] Create `PullRequestController` with endpoints: `GET /api/pull-requests`, `GET /api/pull-requests/{id}`, `POST /api/pull-requests/sync`
- [ ] Add global scheduled job (`@Scheduled(fixedDelay = 900000)` for 15 min)
- [ ] Create DTOs: `PullRequestDTO`, `PullRequestSummaryDTO`
- [ ] Write unit tests for sync logic
- [ ] Write integration tests with mock GitHub responses

**Backend: Manual Refresh Cooldown**
- [ ] Implement cooldown mechanism (in-memory cache with timestamps)
- [ ] Add `RefreshCooldownService` with 30-second cooldown per board
- [ ] Update sync endpoints to check cooldown before executing
- [ ] Return 429 (Too Many Requests) if within cooldown period
- [ ] Add cooldown remaining time in response headers
- [ ] Write tests for cooldown logic

**Frontend: PR List View**
- [ ] Create `PullRequestList` component (table/card view)
- [ ] Implement `pullRequestService.ts` (API client)
- [ ] Display PR metadata (title, repo, author, age, status)
- [ ] Add sorting and filtering options
- [ ] Show sync status indicator
- [ ] Add manual sync button with cooldown feedback
- [ ] Write tests for `PullRequestList` with MSW
- [ ] Create MSW handlers for PR endpoints

---

### **Phase 5: Kanban Board Backend (Week 3-4)**

**Backend: Board Data Model**
- [ ] Create `Board` entity (id, userId, name, description, refreshIntervalMinutes, createdAt, updatedAt)
- [ ] Create `BoardColumn` entity (id, boardId, name, displayOrder)
- [ ] Create `BoardPullRequest` entity (id, boardId, pullRequestId, columnName, position, userNotes, addedAt)
- [ ] Create repositories: `BoardRepository`, `BoardColumnRepository`, `BoardPullRequestRepository`
- [ ] Add indexes for performance (boardId, pullRequestId, position)

**Backend: Board Service & API**
- [ ] Implement `BoardService` with methods: createBoard, updateBoard, deleteBoard, getBoard, getAllBoards, addPRToBoard, removePRFromBoard, movePR, updatePRNotes, reorderPRs
- [ ] Add optimistic locking with `@Version` annotation on entities
- [ ] Implement custom column management (add, remove, reorder columns)
- [ ] Create per-board refresh logic (override global interval)
- [ ] Create `BoardController` with full CRUD endpoints
- [ ] Add endpoints: `POST /api/boards`, `GET /api/boards`, `GET /api/boards/{id}`, `PUT /api/boards/{id}`, `DELETE /api/boards/{id}`
- [ ] Add endpoints: `POST /api/boards/{id}/pull-requests`, `DELETE /api/boards/{id}/pull-requests/{prId}`, `PUT /api/boards/{id}/pull-requests/{prId}`, `POST /api/boards/{id}/refresh`
- [ ] Create comprehensive DTOs: `BoardDTO`, `CreateBoardRequest`, `UpdateBoardRequest`, `AddPRToBoardRequest`, `MovePRRequest`, `UpdateNotesRequest`
- [ ] Write unit tests for all board operations
- [ ] Write integration tests for concurrent updates (optimistic locking)

**Backend: Board-Specific Refresh**
- [ ] Update `PullRequestSyncService` to accept board ID parameter
- [ ] Implement board-specific scheduled tasks (dynamic scheduling)
- [ ] Add `@Scheduled` method that iterates boards with custom intervals
- [ ] Ensure sync respects cooldown per board
- [ ] Write tests for board-specific refresh timing

---

### **Phase 6: Kanban Board Frontend (Week 4-5)**

**Frontend: Board State Management**
- [ ] Create Zustand store for board state (active board, columns, PRs)
- [ ] Implement `boardService.ts` (API client for all board endpoints)
- [ ] Add React Query hooks: `useBoards`, `useBoard`, `useCreateBoard`, `useUpdateBoard`, etc.
- [ ] Implement optimistic updates for drag-and-drop operations
- [ ] Add rollback logic for failed updates

**Frontend: Kanban Board UI**
- [ ] Create `KanbanBoard` page component
- [ ] Implement `BoardColumn` component (column header, PR cards list)
- [ ] Create `PRCard` component (displays PR info, drag handle, notes)
- [ ] Integrate dnd-kit for drag-and-drop functionality
- [ ] Implement drop handlers to call API (movePR endpoint)
- [ ] Add inline editing for PR notes (with debounced save)
- [ ] Add PR detail modal/drawer (shows full PR info)
- [ ] Create board selector dropdown (switch between boards)
- [ ] Add manual refresh button with cooldown indicator
- [ ] Show last sync timestamp
- [ ] Write tests for drag-and-drop operations with MSW
- [ ] Create MSW handlers for board endpoints

**Frontend: Board Management**
- [ ] Create `BoardList` page (shows all boards, create new)
- [ ] Create `CreateBoardModal` component (name, description, refresh interval)
- [ ] Create `EditBoardModal` component
- [ ] Create `BoardSettings` component (manage columns, refresh interval)
- [ ] Add delete board confirmation dialog
- [ ] Implement board search/filter
- [ ] Write tests for board CRUD operations

---

### **Phase 7: Dashboard & Analytics (Week 5)**

**Backend: Dashboard Metrics**
- [ ] Create `DashboardService` with methods: getOverallMetrics, getBoardMetrics
- [ ] Implement queries: count pending PRs, count in-progress PRs, calculate completion rate
- [ ] Add metrics: average review time, PR age distribution
- [ ] Create `DashboardController` with endpoints: `GET /api/dashboard/metrics`, `GET /api/dashboard/boards/{id}/metrics`
- [ ] Create DTOs: `DashboardMetricsDTO`, `BoardMetricsDTO`
- [ ] Add caching for expensive metric calculations
- [ ] Write unit tests for metric calculations
- [ ] Write integration tests for dashboard endpoints

**Frontend: Dashboard Overview**
- [ ] Create `Dashboard` page component (landing page after auth)
- [ ] Implement `dashboardService.ts` (API client)
- [ ] Create metric cards: total PRs pending, in-progress count, completion %
- [ ] Add board selection for filtering metrics
- [ ] Create simple charts (bar/pie charts for PR distribution)
- [ ] Show recent activity feed
- [ ] Add quick links to boards
- [ ] Write tests for `Dashboard` component with MSW
- [ ] Create MSW handlers for dashboard endpoints

---

### **Phase 8: Data Export & Import (Week 5-6)**

**Backend: Export/Import**
- [ ] Create `ExportService` with methods: exportBoards, exportAllData
- [ ] Generate JSON structure: boards, columns, PRs, board assignments, notes
- [ ] Create `ImportService` with methods: importBoards, validateImport
- [ ] Add validation for import data schema
- [ ] Handle conflicts (duplicate boards, PRs)
- [ ] Create `ExportController` with endpoints: `GET /api/export/boards`, `GET /api/export/boards/{id}`, `POST /api/import/boards`
- [ ] Add streaming response for large exports
- [ ] Create DTOs: `ExportDataDTO`, `ImportRequestDTO`, `ImportResultDTO`
- [ ] Write unit tests for export/import logic
- [ ] Write integration tests with sample export files

**Frontend: Export/Import UI**
- [ ] Add "Export" button in board settings (downloads JSON file)
- [ ] Create `ImportModal` component (file upload, validation, preview)
- [ ] Implement `exportService.ts` (API client)
- [ ] Show import preview (list of boards to be imported)
- [ ] Handle import conflicts (ask user to confirm overwrite)
- [ ] Add success/error notifications
- [ ] Write tests for export/import flows

---

### **Phase 9: Testing & Documentation (Week 6)**

**Backend Testing**
- [ ] Achieve >80% code coverage for services
- [ ] Write integration tests for all controllers
- [ ] Add end-to-end tests with TestContainers (SQLite)
- [ ] Test GitHub API error scenarios (rate limits, auth failures)
- [ ] Test concurrent updates and optimistic locking
- [ ] Performance test PR sync with large datasets
- [ ] Add test for cooldown mechanism

**Frontend Testing**
- [ ] Achieve >80% component test coverage
- [ ] Test all user flows with MSW (auth, boards, PRs, settings)
- [ ] Add accessibility tests (axe-core)
- [ ] Test drag-and-drop edge cases
- [ ] Test error handling and loading states
- [ ] Add visual regression tests (optional: Chromatic/Percy)

**API Documentation**
- [ ] Complete OpenAPI annotations on all endpoints
- [ ] Add example requests/responses
- [ ] Document error codes and messages
- [ ] Add authentication requirements to spec
- [ ] Test Swagger UI at `/swagger-ui.html`
- [ ] Generate OpenAPI JSON/YAML file

**User Documentation**
- [ ] Write comprehensive `README.md` with getting started guide
- [ ] Document Docker deployment steps
- [ ] Add GitHub PAT creation guide with required scopes
- [ ] Create troubleshooting section (common errors)
- [ ] Document backup/restore procedures (SQLite volume + JSON export)
- [ ] Add architecture diagram
- [ ] Create user guide with screenshots (optional)
- [ ] Document API rate limit considerations
- [ ] Add contributing guidelines (if open source)

---

### **Phase 10: Polish & Deployment (Week 6-7)**

**Performance Optimization**
- [ ] Add database indexes for common queries
- [ ] Optimize N+1 query problems with JPA fetch strategies
- [ ] Implement pagination for large PR lists
- [ ] Add frontend virtual scrolling for long lists
- [ ] Optimize bundle size (code splitting, lazy loading)
- [ ] Add service worker for offline support (optional)

**UI/UX Polish**
- [ ] Add loading skeletons for async operations
- [ ] Implement toast notifications for user actions
- [ ] Add keyboard shortcuts (e.g., refresh, create board)
- [ ] Ensure responsive design (mobile-friendly)
- [ ] Add dark mode support (optional)
- [ ] Improve error messages with actionable guidance
- [ ] Add empty states with helpful CTAs
- [ ] Polish animations and transitions

**Docker & Deployment**
- [ ] Optimize Docker images (smaller sizes, layer caching)
- [ ] Add healthcheck endpoints (`/actuator/health` for backend)
- [ ] Configure logging (volumes for log files)
- [ ] Add environment-specific configs (dev vs prod)
- [ ] Test full Docker setup from scratch
- [ ] Create backup script for SQLite database
- [ ] Document resource requirements (CPU, memory, disk)
- [ ] Add Docker Compose profiles (dev vs prod)

**Security Hardening**
- [ ] Add rate limiting on API endpoints (per IP)
- [ ] Validate all user inputs (backend validation)
- [ ] Add CSRF protection
- [ ] Ensure PAT encryption key is external (env variable)
- [ ] Add security headers (CORS, CSP, X-Frame-Options)
- [ ] Audit dependencies for vulnerabilities
- [ ] Add secrets scanning to CI (if applicable)

**Final Testing & Release**
- [ ] Perform full end-to-end testing (Docker environment)
- [ ] Test with real GitHub account and PRs
- [ ] Verify data persistence after container restart
- [ ] Test backup and restore procedures
- [ ] Verify all documentation is accurate
- [ ] Create release notes (v1.0.0)
- [ ] Tag release in Git
- [ ] Publish Docker images (optional: Docker Hub)

---

## Progress Tracking

To keep track of your work:

1. **Use this task list as a checklist** - Copy to a separate document and check off items as completed
2. **Git branches** - Create feature branches per phase (e.g., `feature/phase-1-setup`, `feature/phase-2-auth`)
3. **Git commits** - Reference task items in commit messages (e.g., `feat: implement AuthController (#Phase2-Task5)`)
4. **GitHub Projects/Issues** - Convert tasks to GitHub issues and track in a project board
5. **Daily log** - Keep a simple log file noting completed tasks and blockers
