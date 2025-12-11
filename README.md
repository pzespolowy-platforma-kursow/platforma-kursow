## Dev Stack Setup

This repository now includes a minimal end-to-end setup:

- PostgreSQL (seeded on first container start)
- Node.js Express backend exposing `/api` endpoints
- Vite/React frontend with env-driven API base and mock fallback

### Run with Docker Compose

```bash
docker compose up --build
```

- DB: Postgres 15 at `localhost:5432` with `devuser/devpass`, database `devdb`.
- Backend: `http://localhost:4000/api`
- Frontend: `http://localhost:5173`

Schema is loaded from [db-entrypoint/bazadanych.sql](db-entrypoint/bazadanych.sql), and sample data from [db/data_seed.sql](db/data_seed.sql) on first container create.

### Backend tests

Ensure backend is running locally (via compose or `npm start` in backend) then:

```bash
cd backend
npm install
npm run test:sanity
```

This asserts `/api/courses` returns a JSON array with seeded entries.

### Frontend: mock vs API

- Edit [frontend/.env.example](frontend/.env.example) and copy to `.env` if needed.
- Set `VITE_USE_MOCK=true` to use local mock data (development default).
- Set `VITE_USE_MOCK=false` to fetch from API using `VITE_API_BASE_URL`.
- When using API, store a dev token to include the header:

```js
localStorage.setItem('token', 'dev-token')
```

### Acceptance checklist

- Frontend homepage loads; with `VITE_USE_MOCK=false`, lists courses from API.
- `GET /api/courses` returns the seeded 4 courses.
- `GET /api/courses/1` returns course details with `materials`.
- `GET /api/users/1/courses` returns courses enrolled for user 1.
- Backend logs show `Backend listening on port 4000` and Postgres connection ok.
# Projekt zespołowy

2025