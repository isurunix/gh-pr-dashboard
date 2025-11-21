# AGENTS.md

## Project overview

GitHub PR Dashboard - A dockerized single-user web application for managing GitHub pull request reviews locally with customizable kanban boards. Frontend calls GitHub API directly with PAT stored in browser. Backend manages board configurations in SQLite.

**Tech Stack:**
- Backend: Java 21, Spring Boot 3.2+, SQLite (board management only)
- Frontend: React 18+, TypeScript 5+, Vite (GitHub API integration)
- Package: `com.isurunix.ghdashboard`

## Setup commands

```bash
# Backend setup
cd backend
java -version                # Verify Java 21
mvn clean install            # Install dependencies
mvn spring-boot:run          # Start backend on :8080

# Frontend setup
cd frontend
npm install                  # Install dependencies
npm run dev                  # Start dev server on :5173

# Environment setup
cp .env.example .env
# Configure ports and refresh intervals as needed

# Docker (production)
docker-compose up --build    # Start all services
docker-compose down          # Stop services
```

## Testing instructions

- Backend tests: `cd backend && mvn test`
- Frontend tests: `cd frontend && npm test`
- Backend with coverage: `mvn test jacoco:report` (report at `target/site/jacoco/index.html`)
- Frontend with coverage: `npm run test:coverage` (report at `coverage/index.html`)
- Always run tests before committing - both must pass
- Maintain 80%+ code coverage (target 90%+ for critical paths)
- Test naming: Backend `*Test.java` or `*IntegrationTest.java`, Frontend `*.test.tsx`

## Code style

**Backend (Java):**
- Package structure: `controller/`, `service/`, `repository/`, `model/`, `dto/`, `config/`, `exception/`, `client/`
- Use Lombok for boilerplate reduction
- Add JavaDoc for public methods
- Classes: PascalCase, Methods: camelCase, Constants: UPPER_SNAKE_CASE
- Max line length: 120 characters
- Keep methods under 50 lines

**Frontend (TypeScript):**
- Folder structure: `components/`, `services/`, `hooks/`, `store/`, `types/`, `utils/`
- Use functional components with hooks
- TypeScript strict mode enabled
- Components: PascalCase, Hooks: camelCase with 'use' prefix
- Prefer named exports
- Max line length: 100 characters

**Database:**
- Tables: snake_case, plural (`users`, `pull_requests`)
- Columns: snake_case (`github_id`, `created_at`)
- Always add indexes for foreign keys
- Include timestamps: `created_at`, `updated_at`

## Development workflow

- Work in small, testable units
- Create feature branches: `git checkout -b feature/<name>`
- Run tests before each commit: `mvn test` and `npm test`
- Verify builds: `mvn clean package` and `npm run build`
- Commit when tests pass and build succeeds

**Good commit unit examples:**
- Single entity + repository + tests
- Single service method + tests
- Single API endpoint + DTOs + tests

**Avoid:**
- Entire features in one commit
- Combining unrelated changes
- Committing broken/untested code

## Commit message format

Use Conventional Commits:

```
<type>(<scope>): <subject>

<body>

<footer>
```

**Types:** `feat`, `fix`, `docs`, `style`, `refactor`, `test`, `chore`, `perf`

**Examples:**
```
feat(boards): implement board filtering service

- Add BoardFilterService with filter matching logic
- Implement PR filtering by status, author, labels
- Add unit tests for filter matching
```

```
fix(api): handle null response from GitHub API

- Add null check in PullRequestSyncService
- Return empty list instead of throwing NPE
- Add test case for null API response
```

**Commit rules:**
- Use present tense ("add" not "added")
- Keep subject under 72 characters
- Reference issue numbers when applicable
- Never commit sensitive data (tokens, passwords)

## Build and run

**Backend:**
- Build: `mvn clean package`
- Run: `mvn spring-boot:run`
- API docs: http://localhost:8080/swagger-ui.html
- Health check: http://localhost:8080/actuator/health

**Frontend:**
- Build: `npm run build`
- Dev server: `npm run dev`
- Preview build: `npm run preview`
- Frontend proxies `/api` requests to backend at `localhost:8080`

**Docker:**
- Build: `docker-compose build`
- Start: `docker-compose up`
- Logs: `docker-compose logs -f [backend|frontend]`
- Data persists in `./data` directory

## API endpoints

```
# Repositories
GET    /api/repositories
PATCH  /api/repositories/{id}
POST   /api/repositories/sync

# Pull Requests
GET    /api/pull-requests
GET    /api/pull-requests/{id}
POST   /api/pull-requests/sync

# Boards
GET    /api/boards
POST   /api/boards
GET    /api/boards/{id}
PUT    /api/boards/{id}
DELETE /api/boards/{id}
POST   /api/boards/{id}/refresh

# Dashboard & Export
GET    /api/dashboard/metrics
GET    /api/export/boards
POST   /api/import/boards
```

## Troubleshooting

**Port already in use:**
```bash
lsof -i :8080  # Backend
lsof -i :5173  # Frontend
kill -9 <PID>
```

**Maven build fails:**
```bash
mvn clean
mvn clean install -U  # Force update dependencies
```

**npm install fails:**
```bash
npm cache clean --force
rm -rf node_modules package-lock.json
npm install
```

**Database locked:**
```bash
rm data/dashboard.db  # Will be recreated on restart
```

**Docker build fails:**
```bash
docker-compose down -v
docker-compose build --no-cache
docker-compose up
```
