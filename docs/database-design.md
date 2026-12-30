# Database design

One shared schema. The scripts in `backend/database/schema/` are the source of truth.
Ids are UUID strings. Relationships are enforced by the services; there are no foreign key constraints yet.

Additions to the recommended table list: IDEA_FOLLOWERS, CHALLENGE_PARTICIPANTS, COLLABORATION_REQUESTS,
ASSET_REUSES and KUDOS. IDEA_REVIEWS also holds reviewer assignments. IDEA_ATTACHMENTS holds the file
content as well as its metadata. COLLABORATORS holds offers of help and project team members.

| Script | Table | Columns |
|---|---|---|
| 01_users.sql | USERS | id, email, name, department, job_title, skills, is_expert, password_hash, created_at |
| 01_users.sql | ROLES | user_id, role_name |
| 01_users.sql | NOTIFICATIONS | id, user_id, message, link, is_read, created_at |
| 02_ideas.sql | IDEA_CATEGORIES | name, sort_order |
| 02_ideas.sql | IDEAS | id, idea_no, title, problem, solution, benefits, category, idea_type, business_unit, customer, tags, benefit_type, estimated_value, estimated_hours, effort, skills_needed, risks, status, author_id, sponsor_id, lead_id, start_date, target_date, progress, health, submitted_at, decided_at, created_at |
| 02_ideas.sql | IDEA_VOTES | idea_id, user_id |
| 02_ideas.sql | IDEA_FOLLOWERS | idea_id, user_id |
| 02_ideas.sql | IDEA_COMMENTS | id, idea_id, user_id, body, created_at |
| 02_ideas.sql | IDEA_ATTACHMENTS | id, idea_id, file_name, mime_type, file_size, content, created_at |
| 03_reviews.sql | IDEA_REVIEWS | idea_id, reviewer_id, due_date, score, note |
| 03_reviews.sql | REVIEW_SCORES | idea_id, reviewer_id, criterion, rating |
| 03_reviews.sql | WORKFLOW_HISTORY | id, idea_id, user_id, action, note, status, created_at |
| 04_challenges.sql | CHALLENGES | id, title, description, theme, sponsor_id, closes_on, reward |
| 04_challenges.sql | CHALLENGE_PARTICIPANTS | challenge_id, user_id |
| 04_challenges.sql | CHALLENGE_SUBMISSIONS | challenge_id, idea_id |
| 04_challenges.sql | COLLABORATION_REQUESTS | id, idea_id, user_id, skills, message, created_at |
| 04_challenges.sql | COLLABORATORS | request_id, idea_id, user_id, message, status |
| 05_experiments.sql | EXPERIMENTS | id, idea_id, hypothesis, success_criteria, prototype_url, findings, progress, outcome, created_at |
| 05_experiments.sql | REUSABLE_ASSETS | id, name, asset_type, description, url, tags, owner_id, created_at |
| 05_experiments.sql | ASSET_REUSES | asset_id, user_id |
| 06_value_metrics.sql | VALUE_METRICS | id, idea_id, period, planned_savings, planned_hours |
| 06_value_metrics.sql | BENEFIT_RECORDS | id, metric_id, actual_savings, actual_hours, revenue, customers, customer_impact, evidence, recorded_by, verified_by, created_at |
| 06_value_metrics.sql | REWARDS | id, user_id, points, reason, created_at |
| 06_value_metrics.sql | KUDOS | id, from_user, to_user, message, created_at |

## Database runtime notes

- `backend/src/config/hana.js` selects SQLite when `DB_CLIENT=sqlite` and SAP HANA when `DB_CLIENT=hana`. SQLite uses Node.js' built-in `node:sqlite` module and is intended for local development and tests.
- Schema files are executed in lexical filename order by `backend/scripts/db-setup.js`. `npm run db:setup` creates the schema only; `npm run db:demo` also loads `seed/initial-data.sql` and, for file-backed SQLite, removes the existing local database before rebuilding it.
- The seed data is fictional and must not be loaded into production.
- IDs are UUID strings. The current SQL schema does not declare foreign-key constraints; relationships and permissions are enforced in application services.
- Attachment bytes are stored in `IDEA_ATTACHMENTS.CONTENT` as BLOB data, in addition to filename, MIME type and size.
- HANA schema creation and runtime compatibility have not yet been verified against a live HANA tenant. Review/execute the scripts in a non-production test schema before deployment.
