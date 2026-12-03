# Technical Requirements Document (TRD) — EventBook — Event Organiser SaaS

| Field | Detail |
|---|---|
| Project | **EventBook — Event Organiser SaaS** (`spm-saas-event-organiser`) |
| Document | Technical Requirements Document (TRD), version 1.0 |
| Date | 11 November 2026 |
| Prepared by | SPManchester — Software Development |
| Companion documents | PRD.md (what and why) · README.md (presentation & setup) · VERIFICATION.md (live test evidence) |

---

## 1. Architecture — zero level to high level

### 1.0 Zero level (context)
One operator (Manchester Nights Collective) runs one events programme. Staff (organiser, box-office, door) use a desktop web dashboard. The dashboard and the REST API are served by **one Node.js process**; all state lives in **one SQLite file**. The product is the organiser-side companion to the EventBook Tickets app and deliberately shares its ticketing conventions (`EB-` booking references, `EBT-` ticket codes, tier capacity in `capacity_total / capacity_sold`, identical 409 error codes) so both products can run against the same programme model.

### 1.1 Level 1 (system)
```
Browser (dashboard SPA, web/)
        │  fetch, Bearer token, JSON
        ▼
Node.js process (backend/src/server.js → app.js)
  ├── static host: web/index.html · styles.css · app.js
  ├── router: [method, pattern, ...handlers] tables from 12 route modules
  ├── middleware: requireAuth (session lookup) · requireRole(...) · validation · errors
  └── data: node:sqlite DatabaseSync, WAL mode, foreign keys ON
        ▼
SQLite file (backend/data/eventbook-organiser.sqlite) — 12 tables
```

### 1.2 Level 2 (backend modules)
- `server.js` — creates the HTTP server on `PORT` (default **4100**), graceful SIGTERM/SIGINT shutdown.
- `app.js` — builds the route table from the 12 route modules, matches `:id` patterns, runs middleware chains (handlers with a `(req, res, next)` signature run as middleware; terminal handlers receive `(req, res, params)`), serves `/health` and the static dashboard for non-API GETs, and funnels all failures through `middleware/errors.js`. On creation it opens the DB and runs the seed.
- `db.js` — single `DatabaseSync` connection, WAL + foreign keys, and the full schema as an idempotent `CREATE TABLE IF NOT EXISTS` migration (mirrors `database/schema.sql`).
- `seed.js` / `seed-data.js` — fills empty tables only: 3 staff, 7 categories, 6 venues, 6 events with line-ups and tiers, 6 opening bookings (created through the same accounting the booking route uses: capacity incremented, one `tickets` row per unit), and organisation settings.
- `routes/*` — one module per resource area, each exporting an array of `[method, pattern, ...handlers]`.
- `middleware/auth.js` — `requireAuth` resolves the bearer token against `staff_sessions` (joining `staff_users`) and attaches `req.user { id, fullName, email, phone, role }`; `requireRole(...roles)` returns 403 for any other role.
- `middleware/validate.js` — `isEmail`, `isDate`, `isTime`, `required`, `idParam`.
- `utils/respond.js` — `sendJson / ok / fail / readBody` (1 MB body cap, invalid JSON → 400) and the `gbp` pence→GBP formatter.
- `utils/tokens.js` — scrypt `hashPassword / verifyPassword` (per-user random salt, `timingSafeEqual`), opaque session tokens (32 random bytes), `bookingReference()` → `EB-XXXXXX`, `ticketCode(reference)` → `EBT-XXXXXX-XXXX`, `payoutReference()` → `PO-XXXXXX`.
- `utils/shapes.js` — the single place API responses are shaped: `tierShape` (adds `remaining`, `soldOut`), `eventShape` (category, venue, tiers, sold/capacity aggregates, confirmed revenue, checked-in count, line-up), `bookingShape` (items with line totals, every ticket with its QR payload).

### 1.3 Level 3 (web dashboard)
`web/app.js` is a hash-routed SPA with no build step and no framework. The token lives in `localStorage`; every view is an async function that fetches its data and renders through the shared `shell()` (violet→fuchsia sidebar + main column). Routes: `#/signin`, `#/dashboard`, `#/events`, `#/event/:id`, `#/new-event`, `#/venues`, `#/tiers/:eventId`, `#/bookings`, `#/booking/:id`, `#/checkin`, `#/attendees[/:eventId]`, `#/payouts`, `#/reports`, `#/settings`. The backend serves these files itself, so `node src/server.js` is the whole product.

### 1.4 Level 4 (verification & preview)
- `tests/run-tests.js` — boots the real app on a fresh temporary DB (port 4199) and runs 31 assertions over HTTP (see §7).
- `preview/make_screenshots.py` — PIL renderer at 1440×900 (drawn at 1.5×) replicating `web/styles.css` (violet `#6D28D9`, deep violet `#4C1D95`, fuchsia `#C026D3`, canvas `#F6F3FB`) with the seeded catalogue copy; writes the 14 PNGs in `screenshots/`.

## 2. Technology decisions

| Decision | Choice | Why |
|---|---|---|
| Runtime deps | **None** — `node:http`, `node:sqlite`, `node:crypto` only | The whole product runs with `node src/server.js`; nothing to install, audit or break |
| Database | SQLite via `node:sqlite` (`DatabaseSync`) | Synchronous calls make check-and-decrement atomic within a handler turn — the capacity rule needs no locks or transactions across awaits |
| Money | Integer pence end-to-end | No floating-point rounding; GBP strings are presentation only |
| Auth | Opaque bearer tokens in a sessions table | Revocable, expiring (72h default), no JWT secret management; passwords scrypt-hashed with per-user salts |
| Tickets | One DB row per ticket unit | Per-person door admission for group bookings; a booking-level code could not express "2 of 4 already in" |
| Frontend | Vanilla JS SPA served by the API process | One command runs everything; the dashboard is an internal tool, so no build pipeline is warranted |
| References | `EB-` bookings, `EBT-` tickets, `PO-` payouts | Matches the EventBook Tickets app exactly, so staff and audiences read the same identifiers |

## 3. The three business rules

### 3.1 Capacity (booking & cancellation)
In `routes/bookings.js#create`: every line's tier is re-read live; `remaining = capacity_total − capacity_sold`. `remaining ≤ 0` → `409 SOLD_OUT`; `quantity > remaining` → `409 INSUFFICIENT_CAPACITY` (message names the remainder). Only after all lines pass are items written, `capacity_sold` incremented and ticket rows issued. The total is `Σ tier.price_pence × quantity` from the database — client totals are never accepted. Cancellation reverses the increments exactly, sets the booking's tickets to `void`, and is refused if any ticket is already `checked_in`. Tier edits enforce `capacity_total ≥ capacity_sold` (`409 CAPACITY_BELOW_SOLD`).

### 3.2 Single-admission check-in
In `routes/checkin.js`: lookup/check-in join `tickets → bookings → events → ticket_tiers` by case-insensitive code. Cancelled/void → `409 TICKET_VOID`; already `checked_in` → `409 ALREADY_CHECKED_IN` including the original `checked_in_at`; otherwise the row flips to `checked_in` with `datetime('now')` and the scanning staff id. Unknown code → `404 TICKET_NOT_FOUND`.

### 3.3 Payout
In `routes/payouts.js`: at generation, `gross_pence = COALESCE(SUM(total_pence),0)` over the event's bookings with `status='confirmed'` (cancelled bookings never count), `fee_pence = 0` (v1.0 platform fee — stored on the row, not implied), `amount_pence = gross_pence − fee_pence`. The three figures are snapshotted onto the payout row so later sales never rewrite history. Marking paid stamps `paid_at`; a second attempt → `409 ALREADY_PAID`.

## 4. Data model (12 tables)

| Table | Key fields | Notes |
|---|---|---|
| `staff_users` | full_name, email UNIQUE, phone, role CHECK(organiser/box-office/door), password_hash | scrypt `salt:hash` |
| `staff_sessions` | token PK, user_id FK, expires_at | opaque bearer sessions |
| `categories` | name UNIQUE, slug UNIQUE, sort_order | 7 seeded |
| `venues` | name, area, address, postcode, capacity, description, access_info, active | 6 seeded |
| `events` | title, category_id FK, venue_id FK, event_date, start/doors/end times, age_guidance, featured, status CHECK(published/draft/cancelled), created_by FK | |
| `event_lineup` | event_id FK CASCADE, act_name, stage, set_time, note, sort_order | |
| `ticket_tiers` | event_id FK CASCADE, name, price_pence, capacity_total, capacity_sold | the capacity ledger |
| `bookings` | reference UNIQUE (`EB-`), event_id FK, status CHECK(confirmed/cancelled), total_pence, attendee_name/email, channel, created_by FK | |
| `booking_items` | booking_id FK CASCADE, tier_id FK, quantity, unit_price_pence | price snapshotted at sale |
| `tickets` | booking_id FK CASCADE, tier_id FK, code UNIQUE (`EBT-`), status CHECK(valid/checked_in/void), checked_in_at, checked_in_by FK | one row per ticket unit |
| `payouts` | reference UNIQUE (`PO-`), event_id FK, gross_pence, fee_pence, amount_pence, booking_count, status CHECK(pending/paid), paid_at, created_by FK | rule in §3.3 |
| `org_settings` | key PK, value | organisation, payout destination, fee display, door policy |

Indexes: `events(event_date)`, `ticket_tiers(event_id)`, `bookings(event_id, status)`, `tickets(code)`, `tickets(booking_id)`. Canonical DDL: `database/schema.sql`; full dataset: `database/seed.sql`.

## 5. API contract (36 endpoints + health)

All under `/api/v1`, all JSON, envelope `{ ok: true, data }` / `{ ok: false, error: { code, message } }`. All except login/register require `Authorization: Bearer <token>`.

| Method & path | Role | Purpose |
|---|---|---|
| `GET /health` (also `/api/v1/health`) | public | service status + events loaded |
| `POST /auth/register` | public | create a staff account (role required) |
| `POST /auth/login` | public | sign in → token + user |
| `GET /auth/me` | any staff | current account |
| `PUT /auth/profile` | any staff | update name/phone |
| `POST /auth/logout` | any staff | end session |
| `GET /dashboard` | any staff | programme stats, upcoming events, latest bookings |
| `GET /categories` | any staff | category reference list |
| `GET /events` (`?status=`, `?search=`) | any staff | event list with sales aggregates |
| `POST /events` | organiser | create event (+ optional tiers, line-up) → 201 |
| `GET /events/:id` | any staff | event detail |
| `PUT /events/:id` | organiser | update event |
| `PATCH /events/:id/status` | organiser | publish / draft / cancel |
| `GET /venues` · `GET /venues/:id` | any staff | venue list / detail + its events |
| `POST /venues` · `PUT /venues/:id` | organiser | create / update venue |
| `GET /events/:id/tiers` | any staff | tiers with remaining/sold-out |
| `POST /events/:id/tiers` | organiser | add tier → 201 |
| `PUT /tiers/:id` | organiser | edit tier (capacity ≥ sold, else 409) |
| `DELETE /tiers/:id` | organiser | remove unsold tier (409 if it has sales) |
| `POST /bookings` | organiser, box-office | create booking (§3.1) → 201 with codes |
| `GET /bookings` (`?eventId=`, `?status=`, `?search=`) | any staff | booking ledger |
| `GET /bookings/:id` | any staff | booking detail incl. ticket codes |
| `PATCH /bookings/:id/cancel` | organiser, box-office | cancel + restore capacity (§3.1) |
| `GET /checkin/lookup?code=` | any staff | inspect a ticket without admitting |
| `POST /checkin` `{ code }` | any staff | admit once (§3.2) |
| `GET /events/:id/checkin-stats` | any staff | issued / admitted / awaiting + recent |
| `GET /attendees?eventId=` | any staff | per-booking attendee + door progress |
| `GET /payouts` · `GET /payouts/:id` | any staff | payout list / detail |
| `POST /payouts` `{ eventId }` | organiser | generate payout (§3.3) → 201 |
| `PATCH /payouts/:id/pay` | organiser | mark paid (409 if already paid) |
| `GET /reports/summary` | any staff | totals + by-event / by-tier / by-channel |
| `GET /reports/sales` | any staff | daily confirmed sales series |
| `GET /settings` · `PUT /settings` | read: any staff · write: organiser | organisation settings |

Error codes used: `VALIDATION` 422 · `UNAUTHORISED` / `SESSION_EXPIRED` / `INVALID_CREDENTIALS` 401 · `FORBIDDEN` 403 · `NOT_FOUND` / `TICKET_NOT_FOUND` 404 · `EMAIL_IN_USE`, `SOLD_OUT`, `INSUFFICIENT_CAPACITY`, `ALREADY_CANCELLED`, `ALREADY_CHECKED_IN`, `TICKET_VOID`, `CAPACITY_BELOW_SOLD`, `TIER_HAS_SALES`, `ALREADY_PAID` 409 · `INVALID_JSON` 400 · `INTERNAL` 500.

## 6. Security

- Passwords: scrypt (64-byte key) with a 16-byte random salt per user; verification uses `crypto.timingSafeEqual`; login failures return one generic message.
- Sessions: 256-bit random tokens, server-side rows with expiry; logout deletes the row.
- Authorisation: role guards run as middleware before every write handler; the door role can only read and check in.
- Input: every id passes through `idParam`; dates/times are regex-validated; request bodies are size-capped; all SQL is parameterised.
- Money and capacity are only ever derived server-side from database state.

## 7. Testing

`tests/run-tests.js` (31 checks, all passing — full output in VERIFICATION.md) covers: health; 401 paths; all three role logins; role 403; sold-out seed state; a two-tier booking with server-computed £64.00 total, `EB-` reference and 3 unique `EBT-` codes; capacity decrement (118 → 116, 38 → 37); `409 INSUFFICIENT_CAPACITY`; `409 SOLD_OUT`; door lookup; first check-in; `409 ALREADY_CHECKED_IN`; check-in stats; cancellation with exact capacity restoration; `409 TICKET_VOID`; payout generation equalling confirmed revenue with fee 0; mark-paid; dashboard, attendees and settings reads. `node --check` passes on all 25 JavaScript files in the package (23 backend, `web/app.js`, `tests/run-tests.js`).

## 8. Complete file inventory (52 files)

```
spm-saas-event-organiser/
├── README.md · PRD.md · TRD.md · PROJECT-DETAILS.md · VERIFICATION.md
├── backend/
│   ├── package.json · README.md
│   └── src/
│       ├── server.js · app.js · db.js · seed.js · seed-data.js
│       ├── routes/      auth.js · dashboard.js · categories.js · events.js · venues.js
│       │                tiers.js · bookings.js · checkin.js · attendees.js · payouts.js
│       │                reports.js · settings.js                      (12 modules)
│       ├── middleware/  auth.js · validate.js · errors.js
│       └── utils/       respond.js · tokens.js · shapes.js
├── database/            schema.sql · seed.sql · README.md
├── web/                 index.html · styles.css · app.js
├── preview/             make_screenshots.py
├── screenshots/         01-sign-in.png · 02-dashboard.png · 03-events.png
│                        04-event-detail.png · 05-new-event.png · 06-venues.png
│                        07-ticket-tiers.png · 08-bookings.png · 09-booking-detail.png
│                        10-check-in-desk.png · 11-attendees.png · 12-payouts.png
│                        13-reports.png · 14-settings.png               (14 PNGs)
└── tests/               run-tests.js
```

**Totals:** 52 files · 24 JavaScript source files (23 backend + web/app.js), plus the test script · 2 SQL files · 14 views = 14 screenshots · 36 API endpoints + health · 12 tables · 31 live checks.

## 9. Running

```bash
cd backend && node src/server.js        # dashboard + API on http://localhost:4100
node tests/run-tests.js                  # from the project root: live suite, fresh DB
python3 preview/make_screenshots.py      # regenerate the 14 view screenshots
```

Environment: `PORT` (default 4100), `HOST`, `DB_PATH` (default `backend/data/eventbook-organiser.sqlite`), `TOKEN_TTL_HOURS` (default 72).
