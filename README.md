# Court Reporting Workflow Manager

## 1. Overview

A simplified workflow management system for a court reporting agency to
manage transcription jobs — from job creation, reporter/editor assignment,
status tracking, to payment calculation.

## 2. Tech Stack

- Backend: Node.js, TypeScript, Express, TypeORM, PostgreSQL, JWT Auth,
  Swagger
- Frontend: React, Vite, TypeScript, TailwindCSS, shadcn/ui, Zustand,
  TanStack Query, React Router v6
- Monorepo: npm workspaces

## 3. Prerequisites

- Node.js v18+
- PostgreSQL running locally
- Create a database named `court_reporting`

## 4. Getting Started

```bash
# Clone repo
git clone <repo-url>
cd assessment-court-reporting-monorepo

# Install all dependencies (root + workspaces)
npm install

# Setup backend env
cd backend
cp .env.example .env
# Edit .env with your local PostgreSQL credentials and JWT secret
cd ..

# Setup frontend env
cd frontend
cp .env.example .env
cd ..

# Run database seed (truncates and reseeds fresh data)
npm run seed --workspace=backend

# Run both backend and frontend
npm run dev
```

- Backend runs on: http://localhost:3000
- Frontend runs on: http://localhost:5173
- Swagger API docs: http://localhost:3000/api-docs

## 5. Seeded Users (for testing)

| Role     | Email                     | Password    | Location |
| -------- | ------------------------- | ----------- | -------- |
| Admin    | admin@court.com           | password123 | Jakarta  |
| Reporter | reporter@court.com (John) | password123 | Jakarta  |
| Reporter | budi@court.com            | password123 | Bandung  |
| Reporter | sari@court.com            | password123 | Jakarta  |
| Editor   | editor@court.com (Jane)   | password123 | Jakarta  |
| Editor   | rina@court.com            | password123 | Jakarta  |

## 6. Workflow / Status Flow

```
NEW → ASSIGNED → TRANSCRIBED → REVIEWED → COMPLETED
```

- **NEW**: Job created by admin
- **ASSIGNED**: Reporter assigned (suggested by location for physical jobs)
- **TRANSCRIBED**: Reporter completes transcription
- **REVIEWED**: Editor assigned and reviews the transcript
- **COMPLETED**: Job finalized, payment can be calculated

## 7. Role-Based Access

- **Admin**: sees all jobs, can create jobs, assign reporters/editors,
  update status
- **Reporter**: sees only jobs assigned to them
- **Editor**: sees only jobs assigned to them

## 8. Reporter Assignment Logic

- For **physical** jobs: reporters in the same city as the job location
  are suggested first
- For **remote** jobs: all available reporters are suggested

## 9. Payment Calculation

- Reporter: paid per minute (duration × rate, e.g. 2000 IDR/min)
- Editor: flat fee per job (e.g. 50000 IDR)
- Payment can be approved or rejected by admin

## 10. API Endpoints

### Auth

- POST /api/auth/login

### Jobs

- GET /api/jobs (filtered by role)
- POST /api/jobs
- GET /api/jobs/:id
- PATCH /api/jobs/:id/assign-reporter
- PATCH /api/jobs/:id/assign-editor
- PATCH /api/jobs/:id/status

### Payments

- GET /api/payments/job/:id
- POST /api/payments/job/:id/calculate
- PATCH /api/payments/:id/status

### Users

- GET /api/users
- GET /api/users/reporters
- GET /api/users/editors
- GET /api/users/reporters/suggest?job_id=xxx

## 11. Project Structure

```
assessment-court-reporting-monorepo/
├── backend/
│   └── src/
│       ├── config/
│       ├── controllers/
│       ├── services/
│       ├── entities/
│       ├── routes/
│       ├── middlewares/
│       └── seeds/
├── frontend/
│   └── src/
│       ├── api/
│       ├── components/
│       ├── pages/
│       ├── store/
│       └── types/
└── package.json
```

## 12. Sample Outputs / Screenshots

### Login Page
![Login Page](screenshots/login.png)

### Dashboard
![Dashboard Page](screenshots/dashboard.png)

### Job Detail - Assign Reporter
![Job Detail Page - Assign Reporter Section](screenshots/job-detail-assign-reporter.png)

### Job Detail - Completed Job
![Job Detail Page - Completed Job](screenshots/job-detail-completed.png)

### Payment Calculation
![Payment Page - Calculated Payment Results](screenshots/payment.png)
