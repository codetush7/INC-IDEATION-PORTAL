# Incture Ideation & Value Portal

**One idea can create meaningful value. Let's innovate together!**

React + Vite + Tailwind CSS · Node.js + Express (MVC with services and repositories) · SAP HANA

## Run it locally (no HANA needed)

Needs Node.js 22.13 or later. Run from this folder.

```powershell
npm ci
Copy-Item backend/.env.example backend/.env
npm run db:demo
```

Open two PowerShell terminals in the project root:

```powershell
# Terminal 1
npm run dev:backend
```

```powershell
# Terminal 2
npm run dev:frontend
```

Open <http://localhost:5173>. Run the automated workflow and permission tests from the project root with `npm test`. Run `npm run build` to create the production frontend bundle.

`npm run db:demo` recreates the local SQLite database and reloads the fictional demo data. Do not use it against a database containing work you want to keep.

Demo accounts (password `Demo@123`, development only):

| E-mail | Roles |
|---|---|
| asha@demo.local, karan@demo.local | Employee |
| ravi@demo.local | Reviewer |
| meera@demo.local | Reviewer, Admin |

## Switch to SAP HANA

1. In `backend/.env` set `DB_CLIENT=hana`, the `HANA_*` values and a long random `JWT_SECRET`.
   The target schema must exist and be empty. The supplied SQL creates the application tables; run this once for a new schema.
2. `npm run db:setup` creates the tables (run once).
3. Create the first administrator:

```bash
cd backend
ADMIN_PASSWORD='choose-a-strong-one' npm run create-admin -- you@company.com "Your Name"
```
   (PowerShell: `$env:ADMIN_PASSWORD='...'; npm run create-admin -- you@company.com "Your Name"`)

The admin then adds employees from **My profile**. Keep production credentials and `.env` outside source control.

## Production

```bash
npm run build                      # builds the React app
NODE_ENV=production npm start      # Express serves the API and the app on PORT
```
Put it behind HTTPS.

## Team ownership

| Member | Frontend | Backend (`backend/src`) | Tables |
|---|---|---|---|
| 1 Ideation | `modules/ideation/` | `idea.*` | `02_ideas.sql` |
| 2 Review and workflow | `modules/review/` | `review.*`, `workflow.service.js` | `03_reviews.sql` |
| 3 Innovation | `modules/innovation/` | `challenge.*`, `experiment.*` | `04`, `05` |
| 4 Value and integration | `modules/analytics/` | `analytics.*`, `value.*` | `06` |

Shared: `components/`, `context/`, `services/`, `config/`, `middleware/`, `01_users.sql`.

**Git:** `main` (release), `dev` (integration), `feature/member<n>-<module>`. Open pull requests into `dev`;
merge `dev` into `main` after integration testing.

**Adding a feature:** repository (SQL) → service (rules and permissions) → controller → route →
module service (Axios) → page. Add a case to `backend/tests/`.

## Not done yet

| Item | State |
|---|---|
| SAP HANA | Connection code and SQL are written but have **not been run against a HANA instance** |
| Single sign-on | Local e-mail and password with JWT; corporate SSO still to be added |
| Branding | Placeholder colours and letter mark |
| Notifications | In-app only, refreshed every 15 seconds |
| Similar ideas | Keyword matching, not AI |
| Attachments | Stored in the database, 5 MB each, no virus scan |
| Scale | Lists are filtered in Node.js; move filtering into SQL before ideas reach thousands |
| Database changes | No migration tool; changes to existing HANA tables need `ALTER TABLE` scripts |
| Currency | INR, April to March financial year |

See `docs/` for the solution design, API reference, database design, local setup, development conventions, and release checklist.
