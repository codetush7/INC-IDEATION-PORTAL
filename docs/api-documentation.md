# API

Base `/api`. All calls except login need `Authorization: Bearer <token>`.
Every response (except file download) is `{ "success": true, "message": "...", "data": ... }`.
Errors use 400, 401, 403, 404, 409, 413, 429 or 500 with `success: false`.

## Auth
| Method | Path | Body / notes |
|---|---|---|
| POST | /auth/login | email, password → token, user |
| GET | /auth/me · /auth/people | current user · names for pickers |
| PUT | /auth/profile | department, title, skills, isExpert |
| PUT | /auth/password | current, next |
| POST | /auth/users | Admin: email, name, department, password, roles |

## Ideas (Member 1)
| Method | Path | Body / notes |
|---|---|---|
| GET | /ideas | q, category, status, scope (mine, following), sort (votes, score), page |
| POST | /ideas | idea fields, submit, challengeId |
| GET | /ideas/:id | Returns idea detail subject to visibility rules |
| PUT | /ideas/:id | Updates an owned draft or resubmits an idea, subject to validation |
| DELETE | /ideas/:id | Deletes drafts only |
| GET | /ideas/home · /ideas/categories · /ideas/similar?text= | |
| POST | /ideas/:id/vote · /follow | toggles |
| POST | /ideas/:id/comments | text |
| POST | /ideas/:id/attachments | multipart field `file` |
| GET | /ideas/attachments/:fileId | file download |

## Reviews and workflow (Member 2)
| Method | Path | Body / notes |
|---|---|---|
| GET | /reviews/queue?tab=new, review, changes, decided | Reviewer |
| GET | /reviews/board | Approved and active delivery items |
| GET | /reviews/notifications | Current user notifications |
| POST | /reviews/notifications/read | Marks notifications read |
| POST | /reviews/:id/reviewers | reviewer |
| POST | /reviews/:id/scores | scores {businessValue, customerImpact, feasibility, alignment, effort, scalability} 1–5, note |
| POST | /reviews/:id/decision | decision (approve, changes, reject, park, reopen), note, sponsor, lead, team[], startDate, targetDate |
| POST | /reviews/:id/advance | to (POC, IMPLEMENTATION, VALUE_REALISED, PARKED), note; lead or Admin only. Quick-win ideas may go from APPROVED directly to IMPLEMENTATION; other ideas need a PoC result of `Scale`. |
| PUT | /reviews/:id/progress | progress, health, note |

## Innovation (Member 3)
| Method | Path | Body / notes |
|---|---|---|
| GET POST | /challenges | POST Admin: title, description, theme, reward, closesOn |
| POST | /challenges/:id/join | |
| GET POST | /challenges/collaboration | POST: idea, skills, message |
| POST | /challenges/collaboration/:requestId/offers | message |
| PUT | /challenges/collaboration/:requestId/offers/:userId | accept |
| GET | /challenges/experts?q= | |
| GET POST | /experiments | ideaId, hypothesis, successCriteria, prototypeUrl, progress, findings, result |
| PUT | /experiments/:id | |
| GET POST | /experiments/assets | name, type, description, url, tags |
| POST | /experiments/assets/:id/reuse | |

## Analytics (Member 4)
| Method | Path | Body / notes |
|---|---|---|
| GET | /analytics/dashboard?businessUnit= · /analytics/leaderboard | |
| POST | /analytics/benefits | ideaId, period (FY26-Q3), plannedSavings, actualSavings, plannedHours, actualHours, revenue, customers, customerImpact, evidence |
| POST | /analytics/benefits/:id/verify | Admin |
| POST | /analytics/kudos | to, message |

## Authentication and operational notes

- Login is `POST /auth/login`; use the returned JWT as a Bearer token for protected routes.
- `GET /auth/me` returns the signed-in user's profile and roles. `POST /auth/users` is Admin-only.
- The route list above reflects the routes registered in `backend/src/routes/`. Individual request fields are validated in the corresponding validators and services; consult those source files when extending an endpoint.
- Uploads use multipart form field `file`; the application currently limits each upload to 5 MB. Attachment download is a binary response, not the standard JSON envelope.
- Role restrictions are enforced in middleware and/or service-level ownership checks. A valid JWT alone does not grant reviewer or administrator actions.
