# Backend — EventBook — Event Organiser SaaS

Node.js REST API built with **built-in modules only** (`node:http`, `node:sqlite`, `node:crypto`) — zero runtime dependencies, nothing to install.

```bash
node src/seed.js     # optional — the server also seeds itself on first start
node src/server.js   # http://localhost:4100  (dashboard at /, API at /api/v1)
curl http://localhost:4100/health
```

| File | Role |
|---|---|
| `src/server.js` | HTTP entry point (PORT env, default 4100) |
| `src/app.js` | Router, route registration, static serving of `../../web` |
| `src/db.js` | SQLite setup + schema (mirrors `../../database/schema.sql`) |
| `src/seed.js` / `src/seed-data.js` | Staff, venues, events, tiers, opening sales, settings |
| `src/routes/` | auth · dashboard · categories · events · venues · tiers · bookings · checkin · attendees · payouts · reports · settings |
| `src/middleware/` | Bearer-token auth with roles (organiser / box-office / door), validation, error handling |
| `src/utils/` | JSON responses, scrypt password hashing, `EB-` / `EBT-` / `PO-` references, API shapes |

Auth: opaque bearer session tokens (72h), passwords hashed with scrypt and a per-user salt. Money is integer pence everywhere; the API also returns formatted GBP strings.
