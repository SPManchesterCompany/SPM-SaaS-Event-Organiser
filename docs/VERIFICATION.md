# Verification — EventBook — Event Organiser SaaS

**Date:** 11 November 2026 · **Environment:** Node.js v24, SQLite via `node:sqlite`, fresh temporary database (seeded by the server on first start) · **Test script:** `tests/run-tests.js` (saved in this package, re-runnable: `node tests/run-tests.js`)

Every check below ran live against the running HTTP server — no mocks. The script starts its own server instance on port 4199 with a throwaway database, signs in as all three staff roles, and exercises the full organiser journey: booking → capacity → door check-in → cancellation → payout.

## Results — 31 passed, 0 failed

```text
PASS  health endpoint  — {"service":"eventbook-organiser-api","status":"healthy","eventsLoaded":6,"time":"2026-11-11T15:47:12.489Z"}
PASS  wrong password -> 401  — status 401
PASS  organiser login  — nia.patel@eventbook.co.uk / organiser
PASS  box-office login  — box-office
PASS  door login  — door
PASS  no token -> 401  — status 401
PASS  door role cannot create event -> 403  — status 403
PASS  event list  — 6 events
PASS  seeded Early Bird tier is sold out  — sold 100/100
  Indie Nights before booking: GA remaining=118 FrontRow remaining=38
PASS  booking created 201  — status 201
PASS  booking reference is EB-  — EB-2F458A
PASS  server-computed total £64.00  — £64.00 (6400p)
PASS  3 ticket codes issued, all EBT-  — EBT-2F458A-ED8D, EBT-2F458A-B7BC, EBT-2F458A-B4DF
PASS  ticket codes unique  — 3 distinct codes
PASS  capacity decremented (GA -2, FrontRow -1)  — GA 118->116, FrontRow 38->37
PASS  over-capacity booking -> 409 INSUFFICIENT_CAPACITY  — 409 INSUFFICIENT_CAPACITY — Only 116 General Admission tickets remaining — please reduce the quantity.
PASS  sold-out tier booking -> 409 SOLD_OUT  — 409 SOLD_OUT
PASS  door lookup finds ticket  — Indie Nights: The Ferns + Velvet Parade · General Admission
PASS  first check-in succeeds  — EBT-2F458A-ED8D admitted at 2026-11-11 15:47:12
PASS  second check-in of same code -> 409 ALREADY_CHECKED_IN  — 409 ALREADY_CHECKED_IN — Ticket EBT-2F458A-ED8D was already checked in at 2026-11-11 15:47:12.
PASS  check-in stats show 1 admitted  — checkedIn=1 issued=8
PASS  cancel succeeds  — EB-AC71FA -> cancelled
PASS  cancel restores capacity exactly (+2)  — before-cancel remaining=114, after=116
PASS  cancelled ticket refused at door -> 409 TICKET_VOID  — 409 TICKET_VOID
PASS  payout created with PO- reference  — PO-7C575A
PASS  payout amount equals confirmed revenue exactly  — payout £170.00 = revenue £170.00 (17000p)
PASS  payout fee is zero — nothing hidden  — fee £0.00
PASS  payout marked paid  — paidAt 2026-11-11 15:47:12
PASS  dashboard aggregates  — ticketsSold=116 revenue=£1493.00
PASS  attendee list  — 3 attendees, 8 tickets
PASS  settings readable  — Manchester Nights Collective

RESULT: 31 passed, 0 failed
```

## What the numbers prove

- **Booking `EB-2F458A`** — 2 × General Admission (£18) + 1 × Front Row Standing (£28) for Indie Nights: the server computed **£64.00 (6400p)** from tier prices; the client never supplied a total.
- **Three ticket codes issued, one per ticket unit:** `EBT-2F458A-ED8D`, `EBT-2F458A-B7BC`, `EBT-2F458A-B4DF` — all unique, all in the `EBT-<booking ref>-<random>` format shared with the EventBook Tickets app.
- **Capacity moved exactly:** General Admission remaining 118 → 116, Front Row Standing 38 → 37.
- **Over-capacity refused:** requesting 117 General Admission tickets when 116 remained returned `409 INSUFFICIENT_CAPACITY` naming the remaining count. **Sold-out refused:** the seeded Warehouse Disco Early Bird tier (100/100 sold) returned `409 SOLD_OUT`.
- **Single admission:** code `EBT-2F458A-ED8D` checked in once at 2026-11-11 15:47:12; the second scan of the same code returned `409 ALREADY_CHECKED_IN` quoting the original admission time. A cancelled booking's code returned `409 TICKET_VOID`.
- **Cancellation restores capacity exactly:** a separate 2-ticket booking (`EB-AC71FA`) took General Admission remaining to 114; cancelling returned it to 116 — the precise pre-booking figure.
- **Payout rule — nothing hidden:** payout `PO-7C575A` for Indie Nights equalled the event's confirmed booking revenue **exactly (£170.00 = £170.00, fee £0.00)**. Rule implemented in `backend/src/routes/payouts.js`: `amount_pence = gross_pence − fee_pence`, where gross is `SUM(total_pence)` over the event's `confirmed` bookings only (cancelled bookings never count) and the platform fee is 0 in v1.0.
- **Access control:** no token → 401; wrong password → 401; a door-role account creating an event → 403.

## Syntax checks

`node --check` was run over every JavaScript file in the package (23 backend files, `web/app.js` and the test script — 25 in total) — all passed.

## Web dashboard smoke test

The same server process serves the dashboard: `GET /` returned the SPA shell, `GET /styles.css` and `GET /app.js` returned 200, and `GET /health` reported `eventsLoaded: 6`.
