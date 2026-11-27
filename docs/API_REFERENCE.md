# Asterloom API reference

Base URL in local development: http://127.0.0.1:8000

Except for GET /health/ and POST /api/auth/login/, routes require the following headers:

    Authorization: Token YOUR_TOKEN
    Content-Type: application/json

## Authentication

### POST /api/auth/login/

Request:

    {"username":"demo","password":"AsterloomDemo2026!"}

Response:

    {"token":"<token-value>"}

## Dashboard

### GET /api/dashboard/

Returns the authenticated account's projects, contacts, tasks, sample revenue entries, recent activity and summary counts.

## Projects

- GET /api/projects/
- POST /api/projects/
- GET /api/projects/{id}/
- PATCH /api/projects/{id}/
- DELETE /api/projects/{id}/

Example create payload:

    {
      "name": "Website refresh",
      "client": "Northstar Studio",
      "status": "Planning",
      "progress": 0,
      "due_date": "2026-12-20",
      "color": "green"
    }

Allowed statuses: Planning, In progress, In review, Completed. Progress must be between 0 and 100.

## Clients

- GET /api/contacts/
- POST /api/contacts/
- GET /api/contacts/{id}/
- PATCH /api/contacts/{id}/
- DELETE /api/contacts/{id}/

Example:

    {
      "name": "Jordan Lee",
      "company": "Example Studio",
      "email": "jordan@example.com",
      "initials": "JL",
      "color": "green"
    }

## Tasks

- GET /api/tasks/
- POST /api/tasks/
- GET /api/tasks/{id}/
- PATCH /api/tasks/{id}/
- DELETE /api/tasks/{id}/

Allowed priorities: Low, Medium, High. Allowed statuses: Todo, In progress, Done.

## Health

### GET /health/

Public liveness/database check. Returns {"status":"ok"} when the database connection is available and HTTP 503 otherwise.

## Ownership and permissions

The API uses DRF Token Authentication and requires an authenticated user by default. Business models have a required owner foreign key. ViewSets filter every query by request.user, assign the owner server-side during creation, and return 404 for records belonging to another account. Owner IDs are not accepted as writable serializer fields.
