# Backend (Express + Prisma)

This backend implements the API for platforma-kursow using Express and Prisma (Postgres).


Quick start (local):

1. Create `.env` with `DATABASE_URL` pointing to your Postgres instance, e.g.:

```pwsh
cd backend
Set-Content -Path .env -Value "DATABASE_URL=postgresql://postgres:password@localhost:5432/platforma`nPORT=3000"
```

2. Install dependencies and generate Prisma client:

```pwsh
npm install
npm run prisma:generate
npm run build
npm start
```

Dev:

```pwsh
npm run start:dev
```

API endpoints (summary):

- POST `/auth/register` — body `{ email, name, password }`
- POST `/auth/login` — body `{ email, password }`
- GET `/user/courses?userId=NN` — courses for user (or public courses if no userId)
- GET `/course/:id` — course metadata + materials
- POST `/course` — create course `{ name, author, access }`
- PUT `/course/:id` — update metadata
- DELETE `/course/:id` — delete course
- Course materials CRUD under `/course/:id/content` and `/course/:id/content/:materialId`
- POST `/course/enroll/:id` — body `{ userId }` enroll user to course
- POST `/checkpoint/course/:id/:page` — body `{ userId, points }` create checkpoint
