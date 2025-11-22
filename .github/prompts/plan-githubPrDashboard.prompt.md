# Plan: GitHub PR Dashboard Application (Simplified)

A dockerized single-user web application for managing GitHub PR reviews locally. Frontend handles GitHub API calls directly with PAT stored in browser. Backend manages kanban boards (SQLite) where users manually add PRs and track workflow status (TODO/IN_PROGRESS/IN_REVIEW/DONE). Features JSON export for board configuration backup alongside Docker volume persistence.

## Architecture Decisions

**Simplified approach for single-user local deployment:**
- Frontend calls GitHub API directly (PAT in browser storage)
- Backend only manages board configurations (no PR caching, no sync service)
- No backend authentication (no User entity, encryption, or auth endpoints)
- Repository filtering handled client-side
- Always fetches real-time PR data from GitHub

## Steps

1. **Initialize project structure and Docker setup** - Create monorepo with `frontend/`, `backend/`, and `docker/` directories; add `Dockerfile` for each service with multi-stage builds; configure `docker-compose.yml` with backend (port 8080), frontend (port 3000), SQLite volume mount at `./data:/app/data`, and health checks; initialize Git with `.gitignore` and environment templates (`.env.example` without GitHub PAT - handled in frontend).

2. **Build backend core: board management** - Create entities: `Board` (id, name, description, position, color, created_at, updated_at), `BoardPullRequest` (board_id, repository, pr_number, board_status, display_order, added_at); implement `BoardService` with CRUD operations, PR assignment/reordering; build REST API: `BoardController` (`GET /api/boards`, `POST /api/boards`, `PUT /api/boards/{id}`, `DELETE /api/boards/{id}`, `POST /api/boards/{id}/pull-requests`, `PUT /api/boards/{id}/pull-requests/{prNumber}`) with OpenAPI annotations. No GitHub API integration in backend.

3. **Implement dashboard metrics** - Create `DashboardService` to calculate metrics from board data (PRs per status, PRs per board); implement `DashboardController` with `GET /api/dashboard/metrics` endpoint returning aggregated counts; metrics based on board_status field (TODO/IN_PROGRESS/IN_REVIEW/DONE) without fetching from GitHub.

4. **Add export/import functionality** - Implement `ExportController` (`GET /api/export/boards` returns JSON with all boards and their PR assignments, `POST /api/import/boards` restores boards); add validation for import schema; write tests for export/import with sample data.

5. **Build React frontend with GitHub integration** - Implement `AuthContext` for PAT management (localStorage), `GitHubService` to fetch PRs directly from GitHub API, `Dashboard` page showing metrics from backend + real-time PR data from GitHub, `BoardList` and `BoardDetail` pages, `KanbanBoard` component (dnd-kit for drag-and-drop between TODO/IN_PROGRESS/IN_REVIEW/DONE columns), PR search/filter UI (client-side filtering by repo, base branch, labels, author), use React Query for API state management, Zustand for UI state, configure MSW handlers for backend endpoints only.

6. **Add documentation and deployment** - Integrate SpringDoc OpenAPI 3 for backend API docs, write backend tests (JUnit, Mockito, @SpringBootTest), frontend tests (Vitest, RTL, MSW for backend mocks), create `README.md` with quick start (`docker-compose up`, navigate to `localhost:3000`, enter PAT in browser), deployment guide (volume backup instructions for SQLite), and API documentation link (`localhost:8080/swagger-ui.html`).

## Task List

### **Phase 1: Foundation & Setup (Week 1)** ✅ COMPLETED

**Project Setup** ✅
- [x] Create root directory structure (`frontend/`, `backend/`, `docker/`, `data/`)
- [x] Initialize Git repository with `.gitignore` (node_modules, target, *.db, .env)
- [x] Create `README.md` with project overview
- [x] Add `LICENSE` file (if applicable)

**Backend Bootstrap** ✅
- [x] Initialize Spring Boot project (Java 21, Spring Boot 3.2+, dependencies: Web, Data JPA, Security, Validation)
- [x] Configure `pom.xml` with SpringDoc OpenAPI, SQLite JDBC, Lombok, MapStruct
- [x] Set up `application.yml` (server port 8080, SQLite datasource, JPA config)
- [x] Create base package structure (`controller/`, `service/`, `repository/`, `model/`, `dto/`, `config/`, `exception/`, `client/`)
- [x] Implement global exception handler and error response DTOs
- [x] Configure CORS for frontend origin (http://localhost:3000)

**Frontend Bootstrap** ✅
- [x] Initialize Vite + React + TypeScript project
- [x] Configure `package.json` with dependencies (React Query, Zustand, dnd-kit, Axios, MSW)
- [x] Add UI library (Material-UI or Shadcn/ui)
- [x] Set up folder structure (`components/`, `services/`, `hooks/`, `store/`, `types/`, `mocks/`, `utils/`)
- [x] Configure environment variables (`.env.development`, `.env.production`)
- [x] Set up Vitest and React Testing Library
- [x] Configure MSW handlers structure

**Docker Configuration** ✅
- [x] Create `backend/Dockerfile` (multi-stage: build with Maven, run with JRE 21)
- [x] Create `frontend/Dockerfile` (multi-stage: build with Node, serve with nginx)
- [x] Create `docker-compose.yml` (backend, frontend services with networking)
- [x] Configure volume mounts for SQLite persistence (`./data:/app/data`)
- [x] Add health check endpoints and container health checks
- [x] Create `.env.example` with configuration placeholders
- [x] Test Docker build and startup

---

### **Phase 2: Board & Pull Request Management (Week 2)** ✅ COMPLETED

**Backend: Board Data Model** ✅
- [x] Create `Board` entity (id, name, description, position, color, createdAt, updatedAt)
- [x] Create `BoardPullRequest` entity (id, boardId, repository, prNumber, boardStatus, displayOrder, addedAt)
- [x] Create `BoardStatus` enum (TODO, IN_PROGRESS, IN_REVIEW, DONE)
- [x] Create repositories: `BoardRepository`, `BoardPullRequestRepository`
- [x] Add indexes for performance (boardId, repository, prNumber)

**Backend: Board Service & API** ✅
- [x] Implement `BoardService` with methods: createBoard, updateBoard, deleteBoard, getBoard, getAllBoards
- [x] Implement PR management methods: addPRToBoard, removePRFromBoard, updatePRStatus, reorderPRs
- [x] Add optimistic locking with `@Version` annotation on Board entity
- [x] Create `BoardController` with CRUD endpoints
- [x] Add endpoints: `POST /api/boards`, `GET /api/boards`, `GET /api/boards/{id}`, `PUT /api/boards/{id}`, `DELETE /api/boards/{id}`
- [x] Add endpoints: `POST /api/boards/{id}/pull-requests`, `DELETE /api/boards/{id}/pull-requests/{repository}/{prNumber}`, `PUT /api/boards/{id}/pull-requests/{repository}/{prNumber}/status`
- [x] Create DTOs: `BoardDTO`, `CreateBoardRequest`, `UpdateBoardRequest`, `BoardPullRequestDTO`, `AddPRRequest`, `UpdatePRStatusRequest`
- [x] Add OpenAPI annotations to all endpoints
- [x] Write unit tests for `BoardService` (18 tests, all passing)
- [ ] Write integration tests for `BoardController` _(deferred to Phase 8)_

---

### **Phase 3: Dashboard & Metrics (Week 2)** ✅ COMPLETED

**Backend: Dashboard Metrics** ✅
- [x] Create `DashboardService` with methods: getOverallMetrics, getBoardMetrics
- [x] Implement queries: count PRs per board_status (TODO, IN_PROGRESS, IN_REVIEW, DONE)
- [x] Calculate metrics per board: total PRs, PRs by status, completion percentage
- [x] Create `DashboardController` with endpoints: `GET /api/dashboard/metrics`, `GET /api/dashboard/boards/{id}/metrics`
- [x] Create DTOs: `DashboardMetricsDTO`, `BoardMetricsDTO`, `StatusCountDTO`
- [x] Add caching for metric calculations (optional) - _Skipped, not needed for single-user_
- [x] Write unit tests for metric calculations (7 tests, all passing)
- [ ] Write integration tests for dashboard endpoints _(deferred to Phase 8)_

---

### **Phase 4: Data Export & Import (Week 3)** ✅ COMPLETED

**Backend: Export/Import** ✅
- [x] Create `ExportService` with methods: exportAllBoards, exportBoard(id)
- [x] Generate JSON structure: boards array with nested pull_requests
- [x] Create `ImportService` with methods: importBoards, validateImport
- [x] Add validation for import data schema (board names, PR references)
- [x] Handle conflicts (duplicate boards - skip or overwrite based on flag)
- [x] Create `ExportController` with endpoints: `GET /api/export/boards`, `GET /api/export/boards/{id}`, `POST /api/import/boards`, `POST /api/import/boards/validate`
- [x] Create DTOs: `ExportDataDTO`, `ExportedBoardDTO`, `ExportedPullRequestDTO`, `ImportRequestDTO`, `ImportResultDTO`
- [x] Write unit tests for export/import logic (20 tests: 6 ExportService + 14 ImportService, all passing)
- [ ] Write integration tests with sample export files _(deferred to Phase 8)_

---

### **Phase 5: Frontend Foundation & Testing (Week 3-4)** ✅ COMPLETED

**Frontend: GitHub API Client** ✅
- [x] Create authStore for PAT management (Zustand with localStorage persistence)
- [x] Create Login component (PAT input form)
- [x] Implement `githubService.ts` with methods: getCurrentUser, getRepository, getPullRequest, searchPullRequests, listUserPullRequests, searchRepositories
- [x] Add rate limit handling (parse X-RateLimit headers)
- [x] Add error handling for 401, 403, 404 responses with GitHubAPIError class
- [x] Create hooks: `useGitHubUser`, `useGitHubPullRequest`
- [x] Create TypeScript types for GitHub API and Backend DTOs
- [x] Set up React Query with QueryClientProvider
- [x] Create apiService for all backend endpoints (boards, dashboard, export/import)
- [x] Create hooks: `useBoards`, `useDashboard` with React Query
- [x] Implement boardStore and dashboardStore (Zustand)
- [x] Add Layout and AuthGuard components with React Router
- [x] Fix all TypeScript lint errors

**Phase 5 Testing** ✅ COMPLETED
- [x] Write unit tests for githubService (token management, API calls, error handling) - 12 tests
- [x] Write unit tests for apiService (all backend endpoints) - 17 tests
- [x] Write unit tests for authStore (setToken, clearToken, validateToken) - 4 tests
- [x] Write unit tests for boardStore (CRUD operations) - 4 tests
- [x] Write unit tests for dashboardStore (metrics fetching) - 4 tests
- [x] Create MSW handlers for GitHub API and backend API
- [x] Write tests for Login component (form submission, error handling) - 4 tests
- [x] Write tests for AuthGuard component (redirect logic) - 3 tests
- [x] All 48 frontend tests passing with proper MSW mocking

---

### **Phase 6: Frontend - Board Management UI (Week 4-5)**

**Frontend: PR Discovery & Filtering**
- [ ] Create `PRSearch` component (search by repo, base branch, labels, author)
- [ ] Implement client-side filtering logic
- [ ] Create `PRList` component to display search results
- [ ] Add "Add to Board" action on each PR card
- [ ] Show PR metadata (title, author, status, labels, base branch)
- [ ] Add sorting options (by date, status, repo)
- [ ] Write tests for search and filtering logic

---

### **Phase 6: Frontend - Board UI (Week 4-5)**

**Frontend: Kanban Board UI**
- [ ] Create `BoardList` page (grid/list of all boards, create new button)
- [ ] Implement `BoardCard` component for board list
- [ ] Create `BoardDetail` page with board header and kanban layout
- [ ] Implement `KanbanColumn` component (TODO, IN_PROGRESS, IN_REVIEW, DONE columns)
- [ ] Create `PRCard` component (displays PR info from GitHub API + drag handle)
- [ ] Integrate dnd-kit for drag-and-drop between columns
- [ ] Implement drop handlers to call API (updatePRStatus endpoint)
- [ ] Add PR detail modal showing full GitHub data
- [ ] Add "Remove from Board" action
- [ ] Show loading states and skeletons while fetching GitHub data
- [ ] Implement error boundaries for API failures
---

### **Phase 6: Frontend - Board Management UI (Week 4-5)**

**Frontend: Kanban Board View**
- [ ] Create `BoardDetail` page component
- [ ] Implement `KanbanBoard` component with 4 columns (TODO, IN_PROGRESS, IN_REVIEW, DONE)
- [ ] Create `KanbanColumn` component
- [ ] Create `PRCard` component (shows title, author, labels, status)
- [ ] Integrate @dnd-kit/core for drag-and-drop functionality
- [ ] Implement drag handlers (onDragStart, onDragEnd, API update)
- [ ] Add loading states during drag operations
- [ ] Show optimistic UI updates (instant drag, API call in background)

**Frontend: Board Management**
- [ ] Create `BoardList` page to display all boards
- [ ] Create `CreateBoardModal` component (name, description, color picker)
- [ ] Create `EditBoardModal` component
- [ ] Create `DeleteBoardDialog` confirmation component
- [ ] Implement board CRUD operations with API calls
- [ ] Implement `BoardCard` component with board preview
- [ ] Add board deletion with confirmation dialog
- [ ] Show PR count per board in BoardCard
- [ ] Add board search/filter functionality
- [ ] Implement board reordering (drag-and-drop)

**Frontend: PR Discovery & Search**
- [ ] Create `PRSearchModal` component (search by repo, base branch, labels, author)
- [ ] Implement client-side filtering logic
- [ ] Create `PRList` component to display search results
- [ ] Add "Add to Board" action on each PR card
- [ ] Show PR metadata (title, author, status, labels, base branch)
- [ ] Add sorting options (by date, status, repo)
- [ ] Implement PR removal from board

**Phase 6 Testing** _(Complete during development)_
- [ ] Write unit tests for KanbanBoard component
- [ ] Write unit tests for KanbanColumn component
- [ ] Write unit tests for PRCard component (rendering, interactions)
- [ ] Write tests for drag-and-drop logic with @dnd-kit/core testing utilities
- [ ] Write tests for CreateBoardModal (form validation, submission)
- [ ] Write tests for EditBoardModal
- [ ] Write tests for DeleteBoardDialog
- [ ] Write tests for PRSearchModal (filtering, selection)
- [ ] Write integration tests for BoardList page
- [ ] Write integration tests for BoardDetail page with MSW
- [ ] Test optimistic updates and error rollback
- [ ] Test PR search and filtering logic
- [ ] Create MSW handlers for all board endpoints (if not already done in Phase 5)

---

### **Phase 7: Frontend - Dashboard & Settings (Week 5-6)**

**Frontend: Dashboard Overview**
- [ ] Implement `Dashboard` page with metrics from backend API
- [ ] Create `MetricCard` component (total PRs, PRs per status)
- [ ] Add board-specific metrics section
- [ ] Create `MetricsChart` component (bar/pie charts for PR distribution)
- [ ] Add quick links to boards with PR counts
- [ ] Add "Refresh" button to reload metrics
- [ ] Show loading states and error handling

**Frontend: Settings Page**
- [ ] Implement `Settings` page component
- [ ] Add PAT management section (view/update/clear token)
- [ ] Add theme toggle (light/dark mode) - optional
- [ ] Add refresh interval configuration
- [ ] Show GitHub API rate limit information
- [ ] Add "Export All Boards" button
- [ ] Create `ImportModal` for JSON import with validation
- [ ] Add success/error toast notifications

**Frontend: Export/Import UI**
- [ ] Add "Export" button in board settings (downloads JSON file)
- [ ] Implement export functionality for single board
- [ ] Create `ImportModal` component (file upload, validation, preview)
- [ ] Show import preview (list of boards to be imported)
- [ ] Handle import conflicts with confirmation dialog
- [ ] Add import progress indicator
- [ ] Show import results (imported, skipped, failed counts)

**UI/UX Polish**
- [ ] Add loading skeletons for all async operations
- [ ] Implement toast notification system
- [ ] Add keyboard shortcuts (create board: Ctrl+B, search: Ctrl+K)
- [ ] Ensure responsive design (mobile-friendly layouts)
- [ ] Improve error messages with actionable guidance
- [ ] Add empty states with helpful CTAs
- [ ] Polish animations and transitions
- [ ] Add confirmation dialogs for destructive actions

**Phase 7 Testing** _(Complete during development)_
- [ ] Write unit tests for Dashboard component
- [ ] Write unit tests for MetricCard and MetricsChart
- [ ] Write unit tests for Settings page
- [ ] Write tests for ImportModal (validation, preview, submission)
- [ ] Write tests for export functionality
- [ ] Write integration tests for dashboard metrics flow
- [ ] Test toast notifications
- [ ] Test keyboard shortcuts
- [ ] Test responsive layouts
- [ ] Create MSW handlers for dashboard and export/import endpoints

---

### **Phase 8: Integration Testing & Documentation (Week 6-7)**

**Backend Integration Testing** _(Previously deferred from Phases 2-4)_
- [ ] Write integration tests for BoardController (all CRUD endpoints)
- [ ] Write integration tests for DashboardController (metrics endpoints)
- [ ] Write integration tests for ExportController (export/import endpoints)
- [ ] Add end-to-end tests with TestContainers (SQLite)
- [ ] Test concurrent updates and optimistic locking
- [ ] Test error scenarios and validation
- [ ] Achieve >80% backend code coverage
- [ ] Run coverage report and address gaps

**Frontend E2E Testing** _(Critical user flows)_
- [ ] E2E test: Login flow (PAT input, validation, authentication)
- [ ] E2E test: Create board flow (form validation, API call, navigation)
- [ ] E2E test: Add PR to board flow (search, select, add, verify)
- [ ] E2E test: Drag-and-drop PR between columns (UI update, API call)
- [ ] E2E test: Dashboard metrics display (data loading, rendering)
- [ ] E2E test: Export/import boards (file download, upload, validation)
- [ ] Test error handling and recovery flows
- [ ] Test accessibility with axe-core

**API Documentation**
- [ ] Complete OpenAPI annotations on all endpoints
- [ ] Add example requests/responses for all endpoints
- [ ] Document error codes and messages
- [ ] Test Swagger UI at `/swagger-ui.html`
- [ ] Generate OpenAPI JSON/YAML file for frontend reference

**User Documentation**
- [ ] Write comprehensive `README.md` with getting started guide
- [ ] Document Docker deployment steps
- [ ] Add GitHub PAT creation guide with required scopes (read:user, repo)
- [ ] Create troubleshooting section (common errors, rate limits)
- [ ] Document backup/restore procedures (SQLite volume + JSON export)
- [ ] Add architecture diagram showing frontend→GitHub API and frontend→backend flows
- [ ] Create user guide with screenshots (optional)
- [ ] Document GitHub API rate limit considerations (5000 req/hour)
- [ ] Add contributing guidelines (if open source)

---

### **Phase 9: Polish & Deployment (Week 7)** _(previously Phase 10)_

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
- [ ] Add security headers (CORS, CSP, X-Frame-Options)
- [ ] Audit dependencies for vulnerabilities
- [ ] Add secrets scanning to CI (if applicable)
- [ ] Document PAT security considerations (localStorage risks)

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

## Key Simplifications from Original Plan

1. **No backend authentication** - PAT stored in browser (localStorage), no User entity or encryption
2. **No PR caching** - Frontend fetches PR data directly from GitHub API in real-time
3. **No repository entity** - No separate tracking of repositories, filtered client-side
4. **No sync service** - No scheduled tasks, no cooldown mechanism, no ETag caching
5. **Simplified board model** - Boards only store PR references (repo + number) and workflow status
6. **Board-specific workflow** - `board_status` field tracks TODO/IN_PROGRESS/IN_REVIEW/DONE per board
7. **Frontend filtering** - All PR filtering (base branch, labels, author) handled client-side
8. **Simpler metrics** - Dashboard metrics based only on board data, not GitHub PR states

## Benefits of Simplified Architecture

- **Faster development** - ~40% less backend code (no auth, sync, repository management)
- **Real-time data** - Always shows current GitHub state, no stale cached data
- **Simpler deployment** - Backend only manages boards (SQLite CRUD operations)
- **Better for single-user** - No unnecessary complexity for local deployment
- **Flexible filtering** - Client-side filtering more responsive and customizable
