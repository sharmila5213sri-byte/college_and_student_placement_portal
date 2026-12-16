# Placement and Internship Portal

A placement portal for college placement teams to publish job and internship
drives, automatically check student eligibility, manage applications and
interviews, and track placement analytics.

**Stack:** React + Vite frontend, Node.js + Express REST API, MongoDB with
Mongoose, and JWT authentication.

## Project layout

```text
placement-portal/
├── backend/                  # Express API and MongoDB models
│   ├── config/db.js
│   ├── middleware/           # JWT auth and eligibility rules
│   ├── models/index.js
│   ├── routes/                # Auth, students, drives, applications, interviews,
│   │                           # notifications, analytics
│   └── seed.js                # Demo admin, companies, and drives
├── docs/                      # Project/report deliverables and diagrams
└── frontend/                  # React single-page application
    ├── src/main.jsx
    ├── css/style.css
    └── package.json
```

## Setup

### 1. MongoDB

Run MongoDB locally or provision a MongoDB service, then set `MONGODB_URI` in
`backend/.env`. The example value uses a local database named
`placement_portal`.

### 2. Backend API

```bash
cd backend
copy .env.example .env
```

Set a private, long random `JWT_SECRET` in `.env`, then run:

```bash
npm install
npm run seed       # optional: creates demo admin, companies, and drives
npm start          # http://localhost:5000
```

Demo administrator login after seeding: `admin@college.edu` / `admin123`.

### 3. React frontend

In another terminal:

```bash
cd frontend
npm install
npm run dev
```

Open the Vite URL shown in the terminal. Set `VITE_API_BASE` if the API is not
available at `http://localhost:5000/api`.
For a production frontend bundle, run `npm run build`; Vite writes it to
`frontend/dist`.

## Features and API modules

| Feature | Implementation |
|---|---|
| Student sign-up and JWT login | `backend/routes/auth.routes.js` |
| Student profile and resume link | `backend/routes/student.routes.js`, React Profile tab |
| Eligibility checks | `backend/middleware/eligibility.js`, used by drive listing and application routes |
| Drive publishing and interview rounds | `backend/routes/drive.routes.js`, embedded rounds in MongoDB drive documents |
| Applications and shortlisting | `backend/routes/application.routes.js` |
| Interview scheduling and calendar export | `backend/routes/interview.routes.js` |
| Notifications | `backend/routes/notification.routes.js` |
| Placement analytics | `backend/routes/analytics.routes.js`, React admin dashboard |
| MongoDB persistence | `backend/models/index.js` and `backend/config/db.js` |

The eligibility engine is shared by the drive browser and the application
endpoint. The server re-checks eligibility when a student applies rather than
trusting a client-side result. Application uniqueness is enforced by a compound
MongoDB index on drive and student.

## Configuration

See `backend/.env.example` for required settings:

- `MONGODB_URI` — MongoDB connection string.
- `JWT_SECRET` — private signing secret for authentication tokens.
- `PORT` — optional API port (defaults to `5000`).

The API permits cross-origin frontend requests through Express CORS middleware.
