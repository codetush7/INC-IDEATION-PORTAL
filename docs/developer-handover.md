# Developer setup and team handover

## Runtime and repository layout

- Node.js 22.13 or later (the project uses the built-in `node:sqlite` module for local development).
- npm with workspace support; install from the repository root.
- Frontend: React 19, Vite, Tailwind CSS 4, React Router, Axios, and Recharts.
- Backend: Express 5, CommonJS, controllers, services, repositories, middleware, and models.
- Database: Node.js SQLite for local development/tests; SAP HANA through `@sap/hana-client` when `DB_CLIENT=hana`.

```text
INC-IDEATION-PORTAL/
  frontend/                 React/Vite application
    src/modules/            ideation, review, innovation, analytics feature areas
    src/components/         shared UI and layout components
    src/context/            authentication and toast contexts
    src/services/           API, auth, formatting and shared hooks
  backend/
    src/controllers/        HTTP request/response handlers
    src/services/           business rules and workflow orchestration
    src/repositories/       database access and SQL
    src/routes/             API route registration
    src/middleware/         authentication, roles, validation, errors
    src/models/             domain constants and model helpers
    database/schema/        ordered SQL schema scripts
    database/seed/          fictional local demo data
    tests/                  automated API/workflow tests
  docs/                     solution, API, database and handover docs
```

## Local setup (Windows PowerShell)

From the extracted project root:

```powershell
node --version
npm --version
npm ci
Copy-Item backend/.env.example backend/.env
npm run db:demo
```

Start the backend and frontend in separate terminals, both opened at the project root:

```powershell
npm run dev:backend
```

```powershell
npm run dev:frontend
```

Browse to `http://localhost:5173`. Vite proxies `/api` to `http://localhost:5000`. The backend's default port is 5000.

To reset the local demo database, stop the backend and run `npm run db:demo` again. The SQLite file is recreated; local data entered since the previous seed will be lost.

## Demo users

All demo users use `Demo@123`. These accounts and all seeded content are fictional and for local development only.

| Email | Role |
|---|---|
| `asha@demo.local` | Employee |
| `karan@demo.local` | Employee |
| `ravi@demo.local` | Reviewer |
| `meera@demo.local` | Reviewer and Admin |

## SAP HANA configuration

1. Provision a SAP HANA schema for the application and ensure the configured database user has the required table and DML permissions.
2. Edit `backend/.env`; set `DB_CLIENT=hana`, `HANA_HOST`, `HANA_PORT`, `HANA_USER`, `HANA_PASSWORD`, and `HANA_SCHEMA`.
3. Set a unique `JWT_SECRET` with at least 32 characters and set `NODE_ENV=production` for a production deployment.
4. Run `npm run db:setup` once against a new, empty schema. The SQL files in `backend/database/schema/` are executed in filename order.
5. Create the initial administrator from the backend directory:

```powershell
$env:ADMIN_PASSWORD = 'use-a-strong-unique-password'
npm run create-admin -- you@company.com 'Administrator Name'
Remove-Item Env:ADMIN_PASSWORD
```

6. Start the application and validate authentication, CRUD, workflow transitions, uploads, and analytics against the target HANA system.

**HANA validation status:** the HANA adapter and schema scripts are present in this repository, but this archive has not been validated against a live SAP HANA instance. Treat HANA connectivity, SQL compatibility, permissions, and transaction behaviour as pending environment-level validation.

## Test and build commands

| Command | Purpose |
|---|---|
| `npm ci` | Reproducible dependency installation from `package-lock.json` |
| `npm test` | Runs backend Jest/Supertest workflow and permission tests |
| `npm run db:demo` | Recreates SQLite and loads demo seed data |
| `npm run db:setup` | Creates schema tables without demo seed data |
| `npm run build` | Builds the frontend into `frontend/dist` |
| `npm start` | Starts the Express server; serves the built frontend when `frontend/dist` exists |

## Team ownership and Git workflow

| Workstream | Frontend | Backend | Database |
|---|---|---|---|
| Member 1 — Ideation | `frontend/src/modules/ideation/` | `idea.*`, idea services | `02_ideas.sql` |
| Member 2 — Review and workflow | `frontend/src/modules/review/` | `review.*`, `workflow.service.js` | `03_reviews.sql` |
| Member 3 — Innovation | `frontend/src/modules/innovation/` | `challenge.*`, `experiment.*` | `04_challenges.sql`, `05_experiments.sql` |
| Member 4 — Value and integration | `frontend/src/modules/analytics/` | `analytics.*`, `value.*` | `06_value_metrics.sql` |

Shared code should be coordinated before changes: frontend `components/`, `context/`, and `services/`; backend `config/`, `middleware/`, shared repositories/models, and `01_users.sql`.

Branch convention: `main` for release, `dev` for integration, and `feature/member<n>-<module>` for work. Open pull requests into `dev`; merge to `main` after review and integration testing.

Feature implementation path: repository/data access → service/business rules → controller → route → frontend API service → page/component. Add or update automated tests for changed behaviour.

## Known limitations and handover notes

- Corporate SSO is not implemented; authentication is local email/password with JWT.
- Notifications are in-app; the frontend refreshes them periodically. No email or push delivery is configured.
- Similar-idea discovery uses keyword matching, not an AI model.
- Attachments are stored as database content, with a 5 MB upload limit; virus scanning is not implemented.
- List filtering is currently performed in Node.js; evaluate database-side filtering as data volume grows.
- There is no schema migration framework. Use reviewed, versioned `ALTER TABLE` scripts for changes to existing HANA schemas.
- Values and reporting periods are configured for INR and an April–March financial year.
- Demo credentials and seed data must never be deployed to production.
