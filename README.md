# GitHub PR Dashboard

A dockerized single-user web application for managing GitHub pull request reviews locally with customizable kanban boards. Track and organize PRs across multiple repositories with an intuitive drag-and-drop interface.

![Build Status](https://img.shields.io/badge/build-passing-brightgreen)
![Coverage](https://img.shields.io/badge/coverage-80%25-yellow)
![Java](https://img.shields.io/badge/Java-21-orange)
![Spring Boot](https://img.shields.io/badge/Spring%20Boot-3.2+-green)
![React](https://img.shields.io/badge/React-18+-blue)
![TypeScript](https://img.shields.io/badge/TypeScript-5+-blue)

## 📋 Table of Contents

- [Features](#-features)
- [Architecture](#-architecture)
- [Prerequisites](#-prerequisites)
- [Quick Start](#-quick-start)
- [GitHub Personal Access Token](#-github-personal-access-token)
- [Development](#-development)
- [Testing](#-testing)
- [API Documentation](#-api-documentation)
- [Docker Deployment](#-docker-deployment)
- [Configuration](#-configuration)
- [Backup & Restore](#-backup--restore)
- [Troubleshooting](#-troubleshooting)
- [Contributing](#-contributing)

## ✨ Features

- **Kanban Board Management**: Create multiple boards to organize PRs by project, sprint, or team
- **Drag & Drop Interface**: Intuitive kanban-style board with TODO, IN_PROGRESS, IN_REVIEW, and DONE columns
- **Multi-Repository Support**: Track PRs across different GitHub repositories
- **Real-time Metrics**: Dashboard with PR statistics, completion percentages, and status breakdowns
- **Import/Export**: Backup and restore board configurations as JSON
- **Local-First**: All board data stored locally in SQLite - GitHub API called directly from browser
- **Auto-Refresh**: Configurable automatic sync with GitHub for latest PR updates
- **Color Coding**: Customize board colors for easy visual organization

## 🏗 Architecture

### Tech Stack

**Backend**
- Java 21
- Spring Boot 3.2+
- SQLite (board configuration storage)
- Maven (dependency management)
- SpringDoc OpenAPI (API documentation)

**Frontend**
- React 18+ with TypeScript 5+
- Vite (build tool)
- Zustand (state management)
- Tailwind CSS (styling)
- React Beautiful DnD (drag-and-drop)
- Recharts (metrics visualization)

### Design Principles

- **Single User**: Designed for personal local use, not multi-tenant
- **Client-Side GitHub Integration**: Frontend calls GitHub API directly with PAT stored in browser
- **Backend for Board Management**: Backend only manages board configurations, not GitHub data
- **Offline Capable**: Works without backend once PR data is cached in browser

## 📦 Prerequisites

### For Docker Deployment
- Docker 20.10+
- Docker Compose 2.0+

### For Local Development
- Java 21 (verify with `java -version`)
- Node.js 18+ and npm 9+
- Maven 3.8+
- Git

## 🚀 Quick Start

### Using Docker (Recommended)

1. **Clone the repository**
```bash
git clone https://github.com/yourusername/gh-dashboard.git
cd gh-dashboard
```

2. **Create environment configuration** (optional)
```bash
cp .env.example .env
# Edit .env if you want to customize ports or refresh intervals
```

3. **Start the application**
```bash
docker-compose up --build
```

4. **Access the application**
- Frontend: http://localhost:5173
- Backend API: http://localhost:8080
- API Documentation: http://localhost:8080/swagger-ui.html

5. **Configure GitHub access**
- Navigate to http://localhost:5173
- Click "Settings" and enter your GitHub Personal Access Token
- See [GitHub PAT Setup](#-github-personal-access-token) for details

### Local Development

See [Development](#-development) section below.

## 🔑 GitHub Personal Access Token

The application requires a GitHub Personal Access Token (PAT) to fetch PR data.

### Creating a PAT

1. **Navigate to GitHub Settings**
   - Go to https://github.com/settings/tokens
   - Click "Generate new token (classic)"

2. **Configure Token Settings**
   - **Note**: "GitHub PR Dashboard" (or any descriptive name)
   - **Expiration**: Choose based on your preference (90 days recommended)
   
3. **Select Required Scopes**
   - ✅ `repo` - Full control of private repositories
     - Includes: `repo:status`, `repo_deployment`, `public_repo`, `repo:invite`
   - ✅ `read:user` - Read user profile data
   
   **Why these scopes?**
   - `repo`: Allows reading PR details, status, reviews from both public and private repos
   - `read:user`: Enables fetching your user profile for display

4. **Generate and Copy Token**
   - Click "Generate token"
   - **Important**: Copy the token immediately - you won't see it again!

5. **Add to Application**
   - Open the application at http://localhost:5173
   - Click the settings icon (⚙️) in the navigation
   - Paste your token in the "GitHub Personal Access Token" field
   - Click "Save"

### Token Security

⚠️ **Important Security Notes**:
- Token is stored in browser `localStorage` - never sent to backend
- Never commit tokens to git or share them publicly
- Rotate tokens regularly (every 90 days recommended)
- Use fine-grained tokens for better security (if available)
- Revoke tokens immediately if compromised at https://github.com/settings/tokens

### Rate Limits

GitHub API rate limits:
- **Authenticated**: 5,000 requests/hour
- **Unauthenticated**: 60 requests/hour

The application automatically handles rate limiting and displays warnings when approaching limits.

## 💻 Development

### Backend Setup

```bash
cd backend

# Verify Java version
java -version  # Should be Java 21

# Install dependencies
mvn clean install

# Run tests
mvn test

# Run tests with coverage report
mvn test jacoco:report
# View report at: target/site/jacoco/index.html

# Start backend (port 8080)
mvn spring-boot:run
```

Backend will be available at:
- API: http://localhost:8080/api
- Swagger UI: http://localhost:8080/swagger-ui.html
- Health Check: http://localhost:8080/actuator/health

### Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Start dev server (port 5173)
npm run dev

# Run tests
npm test

# Run tests with coverage
npm run test:coverage
# View report at: coverage/index.html

# Build for production
npm run build

# Preview production build
npm run preview
```

Frontend development server: http://localhost:5173

### Project Structure

```
gh-dashboard/
├── backend/
│   ├── src/
│   │   ├── main/
│   │   │   ├── java/com/isurunix/ghdashboard/
│   │   │   │   ├── controller/    # REST endpoints
│   │   │   │   ├── service/       # Business logic
│   │   │   │   ├── repository/    # Data access
│   │   │   │   ├── model/         # JPA entities
│   │   │   │   ├── dto/           # Data transfer objects
│   │   │   │   ├── config/        # Configuration
│   │   │   │   └── exception/     # Error handling
│   │   │   └── resources/
│   │   │       └── application.yml
│   │   └── test/
│   │       └── java/              # Unit & integration tests
│   └── pom.xml
│
├── frontend/
│   ├── src/
│   │   ├── components/           # React components
│   │   ├── services/             # API clients
│   │   ├── hooks/                # Custom React hooks
│   │   ├── store/                # Zustand state management
│   │   ├── types/                # TypeScript types
│   │   └── utils/                # Helper functions
│   ├── package.json
│   └── vite.config.ts
│
├── data/                         # SQLite database (created on first run)
├── docker-compose.yml
├── .env.example
└── README.md
```

## 🧪 Testing

### Backend Tests

```bash
cd backend

# Run all tests
mvn test

# Run specific test class
mvn test -Dtest=BoardServiceTest

# Run with coverage report
mvn test jacoco:report

# Integration tests only
mvn test -Dtest='*IntegrationTest'
```

**Coverage Targets**:
- Minimum: 80%
- Target: 90%+ for critical paths (services, controllers)

**Test Categories**:
- Unit Tests: `*Test.java`
- Integration Tests: `*IntegrationTest.java`

### Frontend Tests

```bash
cd frontend

# Run all tests
npm test

# Run with coverage
npm run test:coverage

# Run specific test file
npm test -- BoardCard.test.tsx

# Watch mode
npm test -- --watch
```

### Running All Tests

```bash
# From project root
./run-all-tests.sh

# Or manually:
cd backend && mvn test && cd ../frontend && npm test
```

## 📚 API Documentation

### Swagger UI

Interactive API documentation available at:
```
http://localhost:8080/swagger-ui.html
```

### OpenAPI Specification

Raw OpenAPI spec available at:
```
http://localhost:8080/api-docs
```

### Key Endpoints

#### Boards
```
GET    /api/boards                    # Get all boards
POST   /api/boards                    # Create board
GET    /api/boards/{id}               # Get board by ID
PUT    /api/boards/{id}               # Update board
DELETE /api/boards/{id}               # Delete board
```

#### Pull Requests
```
GET    /api/boards/{id}/pull-requests              # Get board PRs
POST   /api/boards/{id}/pull-requests              # Add PR to board
PUT    /api/boards/{boardId}/pull-requests         # Update PR status (body)
DELETE /api/boards/{boardId}/pull-requests         # Remove PR (query params)
       ?repository={owner/repo}&prNumber={number}
```

#### Dashboard
```
GET    /api/dashboard/metrics                      # Overall metrics
GET    /api/dashboard/boards/{id}/metrics          # Board-specific metrics
```

#### Export/Import
```
GET    /api/export/boards                          # Export all boards
GET    /api/export/boards/{id}                     # Export specific board
POST   /api/import/boards                          # Import boards
POST   /api/import/boards/validate                 # Validate import data
```

### Error Responses

All error responses follow this format:
```json
{
  "timestamp": "2025-11-23T14:30:00.000+00:00",
  "status": 400,
  "error": "Bad Request",
  "message": "Board name is required",
  "path": "/api/boards"
}
```

**HTTP Status Codes**:
- `200` - Success
- `201` - Created
- `204` - No Content (delete operations)
- `400` - Bad Request (validation error)
- `404` - Not Found
- `409` - Conflict (duplicate resource)
- `500` - Internal Server Error

## 🐳 Docker Deployment

### Production Deployment

1. **Build and start services**
```bash
docker-compose up -d --build
```

2. **View logs**
```bash
# All services
docker-compose logs -f

# Specific service
docker-compose logs -f backend
docker-compose logs -f frontend
```

3. **Stop services**
```bash
docker-compose down
```

4. **Stop and remove volumes** (⚠️ deletes database)
```bash
docker-compose down -v
```

### Environment Variables

Create `.env` file (or use `.env.example` as template):

```env
# Backend Configuration
BACKEND_PORT=8080
DATABASE_PATH=./data/dashboard.db

# Frontend Configuration
FRONTEND_PORT=5173
VITE_API_BASE_URL=http://localhost:8080

# Refresh Configuration
DEFAULT_REFRESH_INTERVAL_MINUTES=15
MANUAL_REFRESH_COOLDOWN_SECONDS=30
```

### Docker Compose Configuration

The `docker-compose.yml` includes:
- **Backend**: Spring Boot application with SQLite volume
- **Frontend**: Nginx serving Vite production build
- **Volumes**: `./data` for persistent SQLite database
- **Networks**: Bridge network for service communication

### Volume Management

Database persists in `./data` directory:
```bash
# Backup database
cp ./data/dashboard.db ./backups/dashboard-$(date +%Y%m%d).db

# Restore database
cp ./backups/dashboard-20251123.db ./data/dashboard.db

# Reset database (⚠️ deletes all data)
rm ./data/dashboard.db
docker-compose restart backend
```

## ⚙️ Configuration

### Backend Configuration

Edit `backend/src/main/resources/application.yml`:

```yaml
server:
  port: 8080

spring:
  datasource:
    url: jdbc:sqlite:./data/dashboard.db
  jpa:
    hibernate:
      ddl-auto: update
    show-sql: false

github:
  refresh:
    default-interval-minutes: 15    # Auto-refresh interval
    cooldown-seconds: 30            # Manual refresh cooldown
```

### Frontend Configuration

Edit `frontend/.env`:

```env
VITE_API_BASE_URL=http://localhost:8080
```

Or for production:
```env
VITE_API_BASE_URL=https://your-domain.com/api
```

### Proxy Configuration

Frontend dev server proxies `/api` to backend (see `vite.config.ts`):

```typescript
server: {
  proxy: {
    '/api': {
      target: 'http://localhost:8080',
      changeOrigin: true
    }
  }
}
```

## 💾 Backup & Restore

### Export Boards (JSON)

**Via UI**:
1. Navigate to Settings
2. Click "Export All Boards"
3. Save JSON file

**Via API**:
```bash
curl http://localhost:8080/api/export/boards > boards-backup.json
```

### Import Boards

**Via UI**:
1. Navigate to Settings
2. Click "Import Boards"
3. Select JSON file
4. Choose whether to overwrite existing boards

**Via API**:
```bash
curl -X POST http://localhost:8080/api/import/boards \
  -H "Content-Type: application/json" \
  -d @boards-backup.json
```

### Database Backup

**SQLite Database**:
```bash
# Backup
sqlite3 ./data/dashboard.db ".backup ./backups/dashboard-$(date +%Y%m%d).db"

# Restore
cp ./backups/dashboard-20251123.db ./data/dashboard.db
docker-compose restart backend  # If using Docker
```

**Full Backup Strategy**:
1. Export boards as JSON (portable)
2. Backup SQLite database (includes all metadata)
3. Store both backups in version control or cloud storage

## 🔧 Troubleshooting

### Common Issues

#### Port Already in Use

**Problem**: `Address already in use` error

**Solution**:
```bash
# Find process using port
lsof -i :8080   # Backend
lsof -i :5173   # Frontend

# Kill process
kill -9 <PID>

# Or change port in .env
BACKEND_PORT=8081
FRONTEND_PORT=5174
```

#### Database Locked

**Problem**: `SQLite database is locked`

**Solution**:
```bash
# Stop application
docker-compose down
# Or: Ctrl+C in terminal

# Remove lock file
rm ./data/dashboard.db-wal
rm ./data/dashboard.db-shm

# Restart
docker-compose up
```

#### GitHub API Rate Limit

**Problem**: "API rate limit exceeded" error

**Solution**:
- Wait for rate limit to reset (check `X-RateLimit-Reset` header)
- Reduce auto-refresh frequency in settings
- Ensure you're using a valid PAT (higher limits for authenticated requests)
- Check current limits: https://api.github.com/rate_limit

#### Maven Build Fails

**Problem**: Maven build or test failures

**Solution**:
```bash
# Clean and rebuild
mvn clean
mvn clean install -U  # Force update dependencies

# Skip tests temporarily
mvn clean install -DskipTests

# Clear local Maven repository if corrupted
rm -rf ~/.m2/repository
mvn clean install
```

#### npm Install Fails

**Problem**: npm install errors or dependency conflicts

**Solution**:
```bash
# Clear cache and reinstall
npm cache clean --force
rm -rf node_modules package-lock.json
npm install

# Use legacy peer deps if needed
npm install --legacy-peer-deps
```

#### Docker Build Fails

**Problem**: Docker build errors or cache issues

**Solution**:
```bash
# Clean rebuild
docker-compose down -v
docker-compose build --no-cache
docker-compose up

# Remove all containers and images
docker system prune -a
docker-compose up --build
```

#### Frontend Can't Connect to Backend

**Problem**: API calls failing with network errors

**Solution**:
1. Verify backend is running: http://localhost:8080/actuator/health
2. Check CORS configuration in `application.yml`
3. Verify proxy configuration in `vite.config.ts`
4. Check browser console for specific error messages
5. Ensure VITE_API_BASE_URL matches backend URL

### Logs

**Backend Logs**:
```bash
# Docker
docker-compose logs -f backend

# Local
# Logs to console with log level in application.yml
```

**Frontend Logs**:
```bash
# Docker
docker-compose logs -f frontend

# Local
# Check browser console (F12)
```

**Enable Debug Logging**:

Edit `application.yml`:
```yaml
logging:
  level:
    com.isurunix.ghdashboard: DEBUG
```

### Getting Help

1. Check existing issues: https://github.com/yourusername/gh-dashboard/issues
2. Review logs for error messages
3. Verify prerequisites are met
4. Try with fresh database (backup first!)
5. Create new issue with:
   - OS and versions (Java, Node, Docker)
   - Steps to reproduce
   - Error messages and logs
   - Screenshots if applicable

## 🤝 Contributing

Contributions welcome! Please follow these guidelines:

1. **Fork the repository**
2. **Create feature branch**: `git checkout -b feature/amazing-feature`
3. **Follow code style**: See `AGENTS.md` for conventions
4. **Write tests**: Maintain 80%+ coverage
5. **Run all tests**: `mvn test && npm test`
6. **Commit with conventional commits**:
   ```
   feat(boards): add board filtering
   fix(api): handle null response from GitHub
   docs(readme): update Docker instructions
   ```
7. **Push to branch**: `git push origin feature/amazing-feature`
8. **Open Pull Request**

See `AGENTS.md` for detailed development workflow.

## 📄 License

This project is licensed under the MIT License - see LICENSE file for details.

## 🙏 Acknowledgments

- GitHub API for PR data access
- Spring Boot community
- React and Vite communities
- All open-source dependencies used in this project

## 📧 Support

- **Issues**: https://github.com/yourusername/gh-dashboard/issues
- **Discussions**: https://github.com/yourusername/gh-dashboard/discussions
- **Email**: your.email@example.com

---

**Made with ❤️ for developers who love organized PR reviews**
