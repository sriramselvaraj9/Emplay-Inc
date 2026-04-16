# AI Prompt Library

A beginner-friendly full-stack application to manage AI image generation prompts with view tracking.

## Stack

- Frontend: Angular 17 (compatible with requirement Angular 14+)
- Backend: Django (plain JSON views, no DRF)
- Database: PostgreSQL
- Cache/Counter: Redis
- Containers: Docker + Docker Compose

## Features

- List all prompts
- Create prompt with validation
- Prompt detail page with live `view_count`
- Redis-backed counter that increments on each detail fetch
- Dockerized local development for all services

## API

Base URL: `http://localhost:8000`

### GET /prompts/
Returns all prompts (summary fields).

### POST /prompts/
Creates a prompt.

Request JSON:

```json
{
  "title": "Cyberpunk City",
  "content": "A cinematic neon cityscape at night with rain and holographic signs...",
  "complexity": 7
}
```

Validation:

- title: minimum 3 characters
- content: minimum 20 characters
- complexity: integer from 1 to 10

### GET /prompts/:id/
Returns one prompt and increments Redis key `prompt:{id}:views`.

Example response:

```json
{
  "id": 1,
  "title": "Cyberpunk City",
  "content": "A cinematic neon cityscape at night with rain and holographic signs...",
  "complexity": 7,
  "created_at": "2026-04-15T12:15:30.000000+00:00",
  "view_count": 3
}
```

## Project Layout

```text
.
├── backend/
│   ├── config/
│   ├── prompts/
│   ├── Dockerfile
│   ├── entrypoint.sh
│   ├── requirements.txt
│   └── manage.py
├── frontend/
│   ├── src/app/components/
│   ├── src/app/services/
│   ├── Dockerfile
│   └── package.json
├── docker-compose.yml
└── .env.example
```

## Run Locally With Docker

1. Copy environment file:

```bash
cp .env.example .env
```

2. Build and run:

```bash
docker compose up --build
```

3. Open applications:

- Frontend: http://localhost:4200
- Backend API: http://localhost:8000/prompts/

## Local Development Without Docker

### Backend

```bash
cd backend
python -m venv .venv
. .venv/Scripts/activate  # Windows PowerShell: .\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
python manage.py migrate
python manage.py runserver
```

Set environment values for PostgreSQL and Redis before starting.

### Frontend

```bash
cd frontend
npm install
npm start
```

## Architectural Notes

- PostgreSQL stores persistent prompt data.
- Redis stores view counters as source of truth.
- Django endpoint for prompt detail increments and returns `view_count` in a single request flow.
- Angular uses one shared service to keep API logic centralized.
- Angular dev proxy routes `/prompts` requests to Django.

## Trade-Offs

- CSRF is exempted for simplified API interaction in assignment context.
- Authentication and tagging are not enabled in this base version.
- Redis counters are in-memory by default container config (sufficient for assignment).

## Bonus Extension Ideas

- Session or JWT authentication for protected create endpoint
- Tag model + filter support (`?tag=`)
- Deploy frontend and backend to Render/Vercel/Railway
- Add screenshots and screen recording links for submission
