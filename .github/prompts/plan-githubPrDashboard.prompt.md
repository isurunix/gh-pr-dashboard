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

### **Phase 5: Frontend - GitHub Integration (Week 3-4)** ✅ COMPLETED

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
- [ ] Write tests for GitHub service with MSW mocking GitHub API _(deferred to Phase 8)_
- [ ] Create MSW handlers for GitHub API endpoints _(deferred to Phase 8)_

**Frontend: PR Discovery & Filtering** _(moved to Phase 6)_
- [ ] Create `PRSearch` component (search by repo, base branch, labels, author)
- [ ] Implement client-side filtering logic
- [ ] Create `PRList` component to display search results
- [ ] Add "Add to Board" action on each PR card
- [ ] Show PR metadata (title, author, status, labels, base branch)
- [ ] Add sorting options (by date, status, repo)
- [ ] Write tests for search and filtering logic

---

### **Phase 6: Frontend - Board UI (Week 4-5)**

**Frontend: Board State Management**
- [ ] Create Zustand store for board state (boards list, active board, PRs per column)
- [ ] Implement `boardService.ts` (API client for backend board endpoints)
- [ ] Add React Query hooks: `useBoards`, `useBoard`, `useCreateBoard`, `useUpdateBoard`, `useDeleteBoard`
- [ ] Add hooks for PR management: `useAddPRToBoard`, `useRemovePRFromBoard`, `useUpdatePRStatus`
- [ ] Implement optimistic updates for drag-and-drop operations

**Frontend: Kanban Board UI**
- [ ] Create `BoardList` page (grid/list of all boards, create new button)
- [ ] Create `BoardDetail` page component
- [ ] Implement `KanbanColumn` component (TODO, IN_PROGRESS, IN_REVIEW, DONE columns)
- [ ] Create `PRCard` component (displays PR info from GitHub API + drag handle)
- [ ] Integrate dnd-kit for drag-and-drop between columns
- [ ] Implement drop handlers to call API (updatePRStatus endpoint)
- [ ] Add PR detail modal showing full GitHub data
- [ ] Add "Remove from Board" action
- [ ] Show loading states while fetching GitHub data
- [ ] Write tests for board UI components with MSW
- [ ] Create MSW handlers for backend board endpoints

**Frontend: Board Management**
- [ ] Create `CreateBoardModal` component (name, description, color picker)
- [ ] Create `EditBoardModal` component
- [ ] Create `BoardSettings` component
- [ ] Add delete board confirmation dialog
- [ ] Implement board search/filter
- [ ] Write tests for board CRUD operations

---

### **Phase 7: Frontend - Dashboard & Polish (Week 5-6)**

**Frontend: Dashboard Overview**
- [ ] Create `Dashboard` page component (landing page after PAT setup)
- [ ] Implement `dashboardService.ts` (API client for backend dashboard endpoints)
- [ ] Create metric cards: total PRs, PRs per status across all boards
- [ ] Add board-specific metrics view (filter by board)
- [ ] Create simple charts (bar/pie charts for PR distribution)
- [ ] Add quick links to boards
- [ ] Write tests for `Dashboard` component with MSW

**Frontend: Export/Import UI**
- [ ] Add "Export" button in board settings (downloads JSON file)
- [ ] Create `ImportModal` component (file upload, validation, preview)
- [ ] Implement `exportService.ts` (API client)
- [ ] Show import preview (list of boards to be imported)
- [ ] Handle import conflicts with confirmation dialog
- [ ] Add success/error notifications
- [ ] Write tests for export/import flows

**UI/UX Polish**
- [ ] Add loading skeletons for async operations
- [ ] Implement toast notifications for user actions
- [ ] Add keyboard shortcuts (e.g., create board, search)
- [ ] Ensure responsive design (mobile-friendly)
- [ ] Add dark mode support (optional)
- [ ] Improve error messages with actionable guidance
- [ ] Add empty states with helpful CTAs
- [ ] Polish animations and transitions

---

### **Phase 8: Testing & Documentation (Week 6-7)**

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
- [ ] Test all user flows with MSW (GitHub auth, boards, PRs, dashboard)
- [ ] Add accessibility tests (axe-core)
- [ ] Test drag-and-drop edge cases
- [ ] Test error handling and loading states
- [ ] Add visual regression tests (optional: Chromatic/Percy)

**API Documentation**
- [ ] Complete OpenAPI annotations on all endpoints
- [ ] Add example requests/responses
- [ ] Document error codes and messages
- [ ] Test Swagger UI at `/swagger-ui.html`
- [ ] Generate OpenAPI JSON/YAML file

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
