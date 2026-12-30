# Clean-unzip and release checklist

Use this checklist on a clean machine or a fresh extraction of the release archive. Do not reuse an existing `node_modules`, `.env`, or SQLite database.

## 1. Archive integrity

- [ ] ZIP opens without an extraction error.
- [ ] One top-level `INC-IDEATION-PORTAL/` folder is present.
- [ ] `package.json` and `package-lock.json` are both at the project root.
- [ ] `backend/.env.example` and `frontend/.env.example` are included.
- [ ] No real `.env`, credentials, `node_modules`, `dist`, local SQLite database, logs, or coverage output is included.

## 2. Fresh install and local database

From the extracted project root, using Node.js 22.13 or later:

```powershell
npm ci
Copy-Item backend/.env.example backend/.env
npm run db:demo
```

Expected: dependency installation completes from the lockfile and the demo SQLite database is created. `db:demo` intentionally resets the local SQLite file and inserts fictional users and sample records.

## 3. Automated checks

```powershell
npm test
npm run build
```

Expected: Jest workflow/permission tests pass and Vite produces `frontend/dist`.

## 4. Manual browser smoke test

Start `npm run dev:backend` and `npm run dev:frontend` in separate terminals. Open `http://localhost:5173` and check:

- [ ] Login with each demo role (employee, reviewer, admin).
- [ ] Employee can create, save, submit, and view an idea.
- [ ] Other employees can vote/comment/follow where permitted; an author cannot vote for their own idea.
- [ ] Reviewer can access the review queue, assign/evaluate/decide within role and workflow rules.
- [ ] Approved ideas can progress through PoC or the quick-win path, then implementation.
- [ ] A value record can be submitted and verified by an admin before the idea reaches `VALUE_REALISED`.
- [ ] Challenge, collaboration, experiment/reusable asset, attachment, dashboard, and leaderboard paths are smoke-tested.
- [ ] Browser console and backend terminal show no unexpected errors.

## 5. HANA environment validation (separate from local SQLite)

- [ ] Confirm target HANA version/driver compatibility and network access.
- [ ] Confirm schema exists and application user permissions are correct.
- [ ] Run the ordered schema scripts against a new, empty schema.
- [ ] Test connection, transactions, parameterised queries, timestamps, BLOB attachments, and all workflow tests against HANA.
- [ ] Create a non-demo administrator and verify production secrets/configuration.

**Release caveat:** a successful SQLite run does not establish that HANA is ready. The current project documentation records live HANA validation as outstanding.

## 6. Package

- [ ] Include source, lockfile, docs, tests, schema scripts, seed script, and `.env.example` files.
- [ ] Exclude `node_modules/`, `.env`, `frontend/dist/` (unless intentionally distributing a built bundle), `portal.sqlite*`, logs, coverage, and secrets.
- [ ] Re-open the final ZIP and repeat sections 1–3 from a fresh extraction.
