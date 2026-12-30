# Solution design

```
React (Vite, Tailwind) ──Axios / JSON──▶ Express
                                          routes → middleware → controllers → services → repositories
                                                                                         └▶ SAP HANA (@sap/hana-client)
```

- **Models** map database rows to API objects and hold fixed values (statuses, scorecard weights).
- **Services** hold business rules and permissions, and run writes in one transaction.
- **Repositories** are the only layer with SQL; all values are parameterised.
- `config/hana.js` uses HANA, or SQLite (built into Node) for laptops and tests.

## Idea workflow
`DRAFT → SUBMITTED → COMMUNITY_FEEDBACK → EXPERT_REVIEW → APPROVED → POC → IMPLEMENTATION → VALUE_REALISED`

| Step | Who | Rule |
|---|---|---|
| Community feedback | Automatic | First vote or comment from a colleague |
| Expert review | Reviewer | Starts when a reviewer is assigned |
| Approved | Reviewer | One evaluation, a sponsor and a lead |
| Changes requested, Rejected, Parked | Reviewer | Comment required; Admin can reopen parked ideas |
| PoC | Lead or Admin | Standard path after approval |
| Implementation | Lead or Admin | A PoC result of `Scale` is required after PoC. An idea typed `Quick win` may move directly from Approved to Implementation. |
| Value realised | Lead or Admin | 100% progress and one verified benefit record |

Authors cannot vote for their own idea or score/decide their own idea. A reviewer must be assigned before scoring; an evaluation is required before approval. Benefit verification is restricted to Admin, and the benefit recorder cannot verify their own record.

Scorecard weights: business value 25, customer impact 20, feasibility 20, alignment 15, effort 10, scale 10
(`backend/src/models/review.model.js` and `frontend/.../ReviewPanel.jsx`).

## Security
bcrypt password hashes; signed JWT with expiry, roles re-read on every request; role middleware plus
ownership checks in services; login rate limit (per server instance); CORS limited to `CLIENT_URL`;
uploads limited to 5 MB and always downloaded, never displayed inline.

## Runtime and deployment shape

The root npm workspace coordinates `frontend` and `backend`. During development, Vite serves the frontend on port 5173 and proxies `/api` to Express on port 5000. In production, build the frontend with `npm run build`; Express serves `frontend/dist` when that directory exists. Configure HTTPS at the hosting/reverse-proxy layer.

Local development and automated tests use Node's built-in SQLite driver. `DB_CLIENT=hana` selects the SAP HANA driver. The HANA connection uses the configured host, port, user, password and current schema, with encrypted transport. HANA deployment requires a pre-created, empty schema and the ordered SQL scripts in `backend/database/schema/`.

## Explicitly out of scope / pending

Corporate SSO, external notification delivery, AI-based similarity matching, attachment malware scanning, a database migration framework, and live HANA validation are not delivered in this archive.
