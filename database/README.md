# Database — EventBook — Event Organiser SaaS

SQLite, accessed through Node's built-in `node:sqlite`. The backend creates and migrates the database automatically on first start (`backend/src/db.js`); the files here are the canonical, reviewable copies.

- `schema.sql` — all 12 tables, constraints and indexes.
- `seed.sql` — the full seeded dataset exactly as `backend/src/seed.js` creates it (3 staff accounts, 7 categories, 6 venues, 6 events, 15 ticket tiers, 14 line-up entries, 6 opening bookings, 113 individual tickets, organisation settings).

## Design notes

- **Money** is integer pence (`total_pence`, `price_pence`, `amount_pence`) — no floating-point money anywhere.
- **Capacity** lives only on `ticket_tiers.capacity_total / capacity_sold` and is changed only by the booking and cancellation routes, synchronously, so overselling is structurally impossible.
- **One ticket row per ticket unit** (`tickets.code`, unique) — that is what makes single-admission door check-in enforceable: first scan sets `status='checked_in'`, every later scan conflicts.
- **Payouts** snapshot gross, fee and amount at generation time. Rule: gross = `SUM(bookings.total_pence)` for the event's `confirmed` bookings; fee = 0 in v1.0; amount = gross − fee.
- Staff passwords are stored as `salt:hash` scrypt digests; sessions are opaque tokens with an expiry.
