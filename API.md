# API Documentation

## Overview

The GitHub PR Dashboard API provides RESTful endpoints for managing kanban boards and organizing pull requests. The API follows REST principles with predictable resource-oriented URLs, JSON request/response bodies, and standard HTTP response codes.

**Base URL**: `http://localhost:8080/api`

**Interactive Documentation**: http://localhost:8080/swagger-ui.html

## Authentication

The API does not require authentication for board management operations. GitHub authentication is handled client-side in the browser using Personal Access Tokens (PATs).

## Common Response Codes

| Code | Description |
|------|-------------|
| 200  | Success - Request completed successfully |
| 201  | Created - Resource created successfully |
| 204  | No Content - Operation successful, no response body |
| 400  | Bad Request - Invalid input or validation error |
| 404  | Not Found - Resource doesn't exist |
| 409  | Conflict - Resource already exists (e.g., duplicate name) |
| 500  | Internal Server Error - Server-side error occurred |

## Error Response Format

All error responses follow this structure:

```json
{
  "timestamp": "2025-11-23T14:30:00.000+00:00",
  "status": 400,
  "error": "Bad Request",
  "message": "Board name is required",
  "path": "/api/boards"
}
```

## Boards API

### List All Boards

Retrieve all boards ordered by position.

**Endpoint**: `GET /api/boards`

**Response**: `200 OK`

```json
[
  {
    "id": 1,
    "name": "Sprint 2025-Q1",
    "description": "Tracking PRs for Q1 2025 sprint",
    "color": "#3B82F6",
    "position": 0,
    "pullRequestCount": 5,
    "createdAt": "2025-11-20T10:00:00",
    "updatedAt": "2025-11-23T14:30:00"
  }
]
```

### Get Board by ID

Retrieve a specific board with its details.

**Endpoint**: `GET /api/boards/{id}`

**Path Parameters**:
- `id` (integer, required) - Board ID

**Response**: `200 OK`

```json
{
  "id": 1,
  "name": "Sprint 2025-Q1",
  "description": "Tracking PRs for Q1 2025 sprint",
  "color": "#3B82F6",
  "position": 0,
  "pullRequestCount": 5,
  "createdAt": "2025-11-20T10:00:00",
  "updatedAt": "2025-11-23T14:30:00"
}
```

**Error Responses**:
- `404 Not Found` - Board doesn't exist

### Create Board

Create a new board with specified properties.

**Endpoint**: `POST /api/boards`

**Request Body**:

```json
{
  "name": "Sprint 2025-Q1",
  "description": "Tracking PRs for Q1 2025 sprint",
  "color": "#3B82F6",
  "position": 0
}
```

**Field Validation**:
- `name`: Required, 1-100 characters, must be unique
- `description`: Optional, max 500 characters
- `color`: Optional, must be valid hex color (`#RGB` or `#RRGGBB`)
- `position`: Optional, integer for display ordering

**Response**: `201 Created`

```json
{
  "id": 1,
  "name": "Sprint 2025-Q1",
  "description": "Tracking PRs for Q1 2025 sprint",
  "color": "#3B82F6",
  "position": 0,
  "pullRequestCount": 0,
  "createdAt": "2025-11-23T14:30:00",
  "updatedAt": "2025-11-23T14:30:00"
}
```

**Error Responses**:
- `400 Bad Request` - Validation error (e.g., empty name, invalid color)
- `409 Conflict` - Board name already exists

### Update Board

Update an existing board's properties.

**Endpoint**: `PUT /api/boards/{id}`

**Path Parameters**:
- `id` (integer, required) - Board ID

**Request Body** (all fields optional):

```json
{
  "name": "Sprint 2025-Q2",
  "description": "Updated description",
  "color": "#10B981",
  "position": 1
}
```

**Response**: `200 OK`

```json
{
  "id": 1,
  "name": "Sprint 2025-Q2",
  "description": "Updated description",
  "color": "#10B981",
  "position": 1,
  "pullRequestCount": 5,
  "createdAt": "2025-11-20T10:00:00",
  "updatedAt": "2025-11-23T14:35:00"
}
```

**Error Responses**:
- `400 Bad Request` - Validation error
- `404 Not Found` - Board doesn't exist
- `409 Conflict` - Board name already exists (if name changed)

### Delete Board

Delete a board and all its pull request associations.

**Endpoint**: `DELETE /api/boards/{id}`

**Path Parameters**:
- `id` (integer, required) - Board ID

**Response**: `204 No Content`

**Error Responses**:
- `404 Not Found` - Board doesn't exist

## Pull Requests API

### Get Board Pull Requests

Retrieve all pull requests for a board, optionally filtered by status.

**Endpoint**: `GET /api/boards/{id}/pull-requests`

**Path Parameters**:
- `id` (integer, required) - Board ID

**Query Parameters**:
- `status` (string, optional) - Filter by status: `TODO`, `IN_PROGRESS`, `IN_REVIEW`, `DONE`

**Response**: `200 OK`

```json
[
  {
    "id": 1,
    "boardId": 1,
    "repository": "facebook/react",
    "prNumber": 123,
    "boardStatus": "IN_PROGRESS",
    "displayOrder": 0,
    "addedAt": "2025-11-20T10:00:00"
  }
]
```

**Examples**:
```bash
# Get all PRs
GET /api/boards/1/pull-requests

# Get only TODO PRs
GET /api/boards/1/pull-requests?status=TODO

# Get only IN_REVIEW PRs
GET /api/boards/1/pull-requests?status=IN_REVIEW
```

### Add Pull Request to Board

Add a GitHub pull request to a board.

**Endpoint**: `POST /api/boards/{id}/pull-requests`

**Path Parameters**:
- `id` (integer, required) - Board ID

**Request Body**:

```json
{
  "repository": "facebook/react",
  "prNumber": 123,
  "boardStatus": "TODO"
}
```

**Field Validation**:
- `repository`: Required, format `owner/repo`
- `prNumber`: Required, positive integer
- `boardStatus`: Optional, defaults to `TODO` if not specified

**Response**: `201 Created`

```json
{
  "id": 1,
  "boardId": 1,
  "repository": "facebook/react",
  "prNumber": 123,
  "boardStatus": "TODO",
  "displayOrder": 0,
  "addedAt": "2025-11-23T14:30:00"
}
```

**Error Responses**:
- `400 Bad Request` - Validation error (invalid repository format, negative PR number)
- `404 Not Found` - Board doesn't exist
- `409 Conflict` - PR already exists on this board

### Update Pull Request Status

Update a pull request's status and display order (useful for drag-and-drop).

**Endpoint**: `PUT /api/boards/{boardId}/pull-requests`

**Path Parameters**:
- `boardId` (integer, required) - Board ID

**Request Body**:

```json
{
  "repository": "facebook/react",
  "prNumber": 123,
  "boardStatus": "IN_PROGRESS",
  "displayOrder": 2
}
```

**Field Validation**:
- `repository`: Required, format `owner/repo`
- `prNumber`: Required, integer
- `boardStatus`: Required, one of `TODO`, `IN_PROGRESS`, `IN_REVIEW`, `DONE`
- `displayOrder`: Optional, integer for ordering within status column

**Response**: `200 OK`

```json
{
  "id": 1,
  "boardId": 1,
  "repository": "facebook/react",
  "prNumber": 123,
  "boardStatus": "IN_PROGRESS",
  "displayOrder": 2,
  "addedAt": "2025-11-20T10:00:00"
}
```

**Error Responses**:
- `400 Bad Request` - Validation error (invalid status)
- `404 Not Found` - Board or PR doesn't exist

### Remove Pull Request from Board

Remove a pull request from a board.

**Endpoint**: `DELETE /api/boards/{boardId}/pull-requests`

**Path Parameters**:
- `boardId` (integer, required) - Board ID

**Query Parameters**:
- `repository` (string, required) - Repository in `owner/repo` format
- `prNumber` (integer, required) - Pull request number

**Response**: `204 No Content`

**Example**:
```bash
DELETE /api/boards/1/pull-requests?repository=facebook/react&prNumber=123
```

**Error Responses**:
- `404 Not Found` - Board or PR doesn't exist

## Dashboard API

### Get Overall Metrics

Retrieve overall dashboard metrics across all boards.

**Endpoint**: `GET /api/dashboard/metrics`

**Response**: `200 OK`

```json
{
  "totalBoards": 3,
  "totalPRs": 15,
  "overallStatusCounts": [
    {
      "status": "TODO",
      "count": 5
    },
    {
      "status": "IN_PROGRESS",
      "count": 4
    },
    {
      "status": "IN_REVIEW",
      "count": 3
    },
    {
      "status": "DONE",
      "count": 3
    }
  ],
  "completionPercentage": 20.0
}
```

**Fields**:
- `totalBoards`: Total number of boards
- `totalPRs`: Total PRs across all boards
- `overallStatusCounts`: Array of status counts with status name and count
- `completionPercentage`: Percentage of PRs in DONE status (0-100)

### Get Board Metrics

Retrieve metrics for a specific board.

**Endpoint**: `GET /api/dashboard/boards/{id}/metrics`

**Path Parameters**:
- `id` (integer, required) - Board ID

**Response**: `200 OK`

```json
{
  "boardId": 1,
  "boardName": "Sprint 2025-Q1",
  "totalPRs": 8,
  "statusCounts": [
    {
      "status": "TODO",
      "count": 2
    },
    {
      "status": "IN_PROGRESS",
      "count": 3
    },
    {
      "status": "IN_REVIEW",
      "count": 2
    },
    {
      "status": "DONE",
      "count": 1
    }
  ],
  "completionPercentage": 12.5
}
```

**Error Responses**:
- `404 Not Found` - Board doesn't exist

## Export/Import API

### Export All Boards

Export all boards with their pull requests as JSON.

**Endpoint**: `GET /api/export/boards`

**Response**: `200 OK`

```json
{
  "exportedAt": "2025-11-23T14:30:00",
  "version": "1.0",
  "boards": [
    {
      "name": "Sprint 2025-Q1",
      "description": "Tracking PRs for Q1 2025 sprint",
      "color": "#3B82F6",
      "position": 0,
      "pullRequests": [
        {
          "repository": "facebook/react",
          "prNumber": 123,
          "boardStatus": "IN_PROGRESS",
          "displayOrder": 0
        }
      ]
    }
  ]
}
```

### Export Specific Board

Export a single board with its pull requests.

**Endpoint**: `GET /api/export/boards/{id}`

**Path Parameters**:
- `id` (integer, required) - Board ID

**Response**: `200 OK` (same structure as export all boards, but single board)

**Error Responses**:
- `404 Not Found` - Board doesn't exist

### Import Boards

Import boards from exported JSON data.

**Endpoint**: `POST /api/import/boards`

**Request Body**:

```json
{
  "boards": [
    {
      "name": "Sprint 2025-Q1",
      "description": "Tracking PRs for Q1 2025 sprint",
      "color": "#3B82F6",
      "position": 0,
      "pullRequests": [
        {
          "repository": "facebook/react",
          "prNumber": 123,
          "boardStatus": "TODO",
          "displayOrder": 0
        }
      ]
    }
  ],
  "overwriteExisting": false
}
```

**Field Validation**:
- `boards`: Required, array of board objects (must not be empty)
- `overwriteExisting`: Optional, boolean (default: false)
  - `false`: Skip boards with existing names
  - `true`: Replace existing boards with same name

**Response**: `200 OK`

```json
{
  "importedBoards": 2,
  "skippedBoards": 1,
  "errors": [],
  "warnings": [
    "Skipped existing board: Sprint 2025-Q1",
    "Duplicate PR facebook/react#456 in board Sprint 2025-Q2"
  ]
}
```

**Response Fields**:
- `importedBoards`: Number of boards successfully imported
- `skippedBoards`: Number of boards skipped (name already exists)
- `errors`: Array of error messages (empty if successful)
- `warnings`: Array of warning messages (non-fatal issues)

**Error Responses**:
- `400 Bad Request` - Validation errors present (check `errors` array in response)

**Common Validation Errors**:
- Empty board name
- Invalid color format
- Empty repository field
- Invalid PR number (null or negative)
- Duplicate PRs in same board

### Validate Import Data

Validate import data without performing the import.

**Endpoint**: `POST /api/import/boards/validate`

**Request Body**: Same as import boards endpoint

**Response**: `200 OK` (same structure as import response, but no data modified)

Use this endpoint to check for errors before actually importing:

```bash
# Validate first
POST /api/import/boards/validate
# Check response for errors

# If no errors, proceed with import
POST /api/import/boards
```

## Rate Limiting

The backend API does not implement rate limiting. However, GitHub's API has rate limits:

- **Authenticated**: 5,000 requests/hour
- **Unauthenticated**: 60 requests/hour

The frontend handles GitHub rate limits automatically and displays warnings when approaching limits.

## CORS

The API accepts requests from:
- `http://localhost:5173` (development)
- `http://localhost:3000` (alternative dev port)

For production deployment, update CORS configuration in `application.yml`:

```yaml
spring:
  web:
    cors:
      allowed-origins:
        - https://your-domain.com
```

## OpenAPI Specification

Download the OpenAPI 3.0 specification:

**JSON Format**: http://localhost:8080/api-docs

**YAML Format**: http://localhost:8080/api-docs.yaml

Import into tools like Postman, Insomnia, or use for code generation.

## Example Workflows

### Creating a Board and Adding PRs

```bash
# 1. Create a board
curl -X POST http://localhost:8080/api/boards \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Sprint 2025-Q1",
    "description": "Q1 Sprint PRs",
    "color": "#3B82F6"
  }'

# Response: { "id": 1, "name": "Sprint 2025-Q1", ... }

# 2. Add PRs to the board
curl -X POST http://localhost:8080/api/boards/1/pull-requests \
  -H "Content-Type: application/json" \
  -d '{
    "repository": "facebook/react",
    "prNumber": 123,
    "boardStatus": "TODO"
  }'

# 3. Update PR status (drag to IN_PROGRESS)
curl -X PUT http://localhost:8080/api/boards/1/pull-requests \
  -H "Content-Type: application/json" \
  -d '{
    "repository": "facebook/react",
    "prNumber": 123,
    "boardStatus": "IN_PROGRESS",
    "displayOrder": 0
  }'
```

### Exporting and Importing Boards

```bash
# 1. Export all boards to file
curl http://localhost:8080/api/export/boards > boards-backup.json

# 2. Import to another instance
curl -X POST http://localhost:8080/api/import/boards \
  -H "Content-Type: application/json" \
  -d @boards-backup.json

# 3. Validate before importing
curl -X POST http://localhost:8080/api/import/boards/validate \
  -H "Content-Type: application/json" \
  -d @boards-backup.json
```

### Getting Dashboard Metrics

```bash
# Overall metrics
curl http://localhost:8080/api/dashboard/metrics

# Specific board metrics
curl http://localhost:8080/api/dashboard/boards/1/metrics
```

## Swagger UI

For interactive API testing, visit:

**http://localhost:8080/swagger-ui.html**

Features:
- Try out API endpoints directly from browser
- See request/response examples
- View detailed schema documentation
- No authentication required for board management

## Support

For API questions or issues:
- GitHub Issues: https://github.com/yourusername/gh-dashboard/issues
- Documentation: https://github.com/yourusername/gh-dashboard/wiki
- Swagger UI: http://localhost:8080/swagger-ui.html
