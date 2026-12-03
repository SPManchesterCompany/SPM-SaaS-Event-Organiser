# Product Requirements Document (PRD) — EventBook — Event Organiser SaaS

| Field | Detail |
|---|---|
| Project | **EventBook — Event Organiser SaaS** (`spm-saas-event-organiser`) |
| Document | Product Requirements Document (PRD), version 1.0 |
| Date | 11 November 2026 |
| Prepared by | SPManchester — Software Development (https://spmanchester.com/) |
| Companion documents | TRD.md (how it is built) · README.md (presentation & setup) · VERIFICATION.md (live test evidence) |
| Companion product | EventBook Tickets app (attendee side) — same events, tiers, `EB-` references and `EBT-` ticket codes |
| Operator | Manchester Nights Collective, a Manchester events promoter running gigs, comedy, food markets, family days and club nights across six venues |

---

## 1. Executive summary

EventBook Organiser is the back-office platform for the EventBook programme. Organisers create events and venues, price ticket tiers, and trust the platform never to oversell; box-office staff sell against the same live capacity audiences see in the app; door staff admit each ticket exactly once by its code; and finance gets a payout that is simply the event's confirmed revenue, with the fee shown as £0.00 rather than buried. It is the organiser-side companion to the EventBook Tickets app: one catalogue, one capacity ledger, two products.

## 2. The market problem

- **Sales live in spreadsheets.** Small promoters track tier sales in a sheet that the box office, the door and the audience-facing listing each copy differently — so the numbers disagree on the night it matters.
- **Overselling is a standing risk.** A 100-capacity club tier sold across three channels will eventually sell 103. Refunding at the door destroys goodwill and the venue relationship.
- **Door control is paper.** Guest lists and email screenshots admit the same ticket twice; nobody knows how many are still to arrive.
- **Money is opaque.** Platforms deduct fees line by line until the organiser cannot reconcile the payout against the door count.
- **Staff access is all-or-nothing.** The person scanning codes on the door should not be able to reprice tiers or mark payouts paid.

## 3. Product vision & goals

**Vision:** one ledger for every ticket — created, sold, admitted and paid out, with the numbers always agreeing.

Goals for v1.0:
1. The complete organiser journey in one dashboard: event → tiers → sales → door → payout.
2. Ticketing rules shared with the audience product: identical `EB-` references, `EBT-` codes, tier capacity semantics and 409 behaviours.
3. Door admission that is provably single-use, per individual ticket (not per booking).
4. Payouts an organiser can reconcile in one glance: gross, fee and amount on one line.

## 4. Success metrics (live-use targets)

| KPI | Target (first 6 months of live use) |
|---|---|
| Oversold tiers | 0 — structurally impossible, monitored via capacity audit |
| Door disputes (code already used / invalid) resolved from the desk screen alone | ≥ 95% |
| Median check-in time per ticket | < 3 seconds |
| Payout reconciliation queries | < 2 per event (fee and gross always visible) |
| Events published end-to-end by organiser staff without developer help | 100% |
| Capacity restored within 1 minute of a cancellation | 100% (automatic, same transaction path) |

## 5. Target users

### 5.1 The organiser (Nia)
Owns the programme. Creates events, sets tiers and capacities, watches sell-through, generates payouts. Needs the whole picture and the authority to change prices and capacities — but never below what is already sold.

### 5.2 Box office (Tom)
Sells tickets by phone and at the venue desk. Needs fast booking against live remaining capacity, a clear reference to read back, and cancellation that instantly frees the places for resale.

### 5.3 Door staff (Jade)
Works the entrance with a queue building. Needs one box: type or scan a code, get an unambiguous admit / already-in / not-valid answer in under a second, plus a running count of who is still to arrive. No access to pricing or payouts.

### 5.4 The venue partner (secondary)
Reads event detail, capacities and access information to staff their room; in v1.0 their data is maintained by the organiser.

## 6. Scope

### 6.1 In scope — as built (v1.0)
- Staff accounts with three roles (organiser / box-office / door), enforced by the API on every route.
- Dashboard: programme totals, upcoming events with sell-through, latest bookings, pending payouts.
- Events: list, detail (line-up, tiers, revenue, check-ins), create with first tiers, edit, publish/draft/cancel.
- Venues: list and create, with capacity and access information.
- Ticket tiers: list, add, edit price/capacity (never below sold), remove unsold tiers.
- Bookings: create against live capacity with server-computed totals, list/search, detail with every ticket code, cancel with exact capacity restoration and code voiding.
- Check-in desk: lookup, single-admission check-in, per-event admitted/awaiting stats and recent admissions.
- Attendees: per-event list with per-booking door progress.
- Payouts: generate per event, mark paid; amount = confirmed revenue, fee £0.00 shown explicitly.
- Reports: totals plus per-event, per-tier and per-channel breakdowns; daily sales series.
- Settings: organisation identity, payout destination, check-in opening and refund policy.

### 6.2 Out of scope (deliberately, v1.0)
- Card payment capture and bank transfer execution (payouts are generated and marked paid; moving the money is a roadmap integration — the amounts and references are already payment-ready).
- Audience-facing sales (that is the EventBook Tickets app, the companion product).
- Seat-level plans (tiers are capacity pools, matching the audience product).
- Multi-organisation tenancy (one operator's programme per deployment in v1.0).

## 7. Functional requirements

| ID | Area | Acceptance criteria |
|---|---|---|
| FR-01 | Staff sign-in | Correct credentials start a session carrying the staff role; wrong credentials return one generic 401; no token returns 401 on every protected route |
| FR-02 | Role enforcement | Door accounts cannot create events or payouts (403); box-office can sell and cancel but not reprice tiers; organiser can do everything (verified live) |
| FR-03 | Event creation | Organiser creates an event with category, venue, date/time and first tiers in one request; it appears in the audience catalogue shape with live capacity |
| FR-04 | Tier management | Capacity can be raised freely and lowered only to the sold count; lowering below sold returns 409 `CAPACITY_BELOW_SOLD`; a tier with sales cannot be deleted (409 `TIER_HAS_SALES`) |
| FR-05 | Booking | Creating a booking computes the total from server-side tier prices, issues one `EB-` reference and one unique `EBT-` code per ticket unit, and decrements every line's capacity (verified: £64.00, 3 codes, 118 → 116) |
| FR-06 | Capacity protection | Requests beyond remaining capacity fail atomically: 409 `SOLD_OUT` when none remain, 409 `INSUFFICIENT_CAPACITY` naming the remainder; no partial decrement (verified live) |
| FR-07 | Cancellation | Cancelling restores every line's capacity exactly, voids the booking's ticket codes, and is refused once any ticket is checked in (409) or when already cancelled |
| FR-08 | Check-in | A valid code admits once and records time + staff member; a second scan returns 409 `ALREADY_CHECKED_IN` with the original time; a cancelled booking's code returns 409 `TICKET_VOID`; an unknown code returns 404 |
| FR-09 | Attendees | The attendee view lists every confirmed booking for the event with ticket counts and live checked-in progress that matches the desk stats |
| FR-10 | Payouts | Generating a payout snapshots gross = sum of the event's confirmed booking totals, fee = 0, amount = gross; marking paid stamps the time; a second mark-paid returns 409 (verified: PO-7C575A, £170.00 = £170.00) |
| FR-11 | Reports | Summary totals equal the ledger: gross revenue, tickets sold and checked in, per-event / per-tier / per-channel splits (verified against the dashboard aggregates) |
| FR-12 | Settings | Organiser can update organisation, payout destination, fee display, check-in opening and refund policy; values persist and are returned by the settings endpoint |

## 8. User journeys (happy paths)

1. **New night on sale:** Organiser signs in → New Event (Coral Nights, Canvas Ancoats) → adds Early Bird / General Release / Group of Four tiers → event is live with capacities the audience app sells against.
2. **Phone sale:** Box office takes a call → creates a booking for 2 × GA + 1 × Front Row → reads back `EB-…` and the total the server computed → the three `EBT-` codes sit on the booking detail.
3. **On the door:** Door staff scans a code → admitted in one tap → the same code presented again shows the first admission time → stats show 1 admitted, 7 to arrive.
4. **After the event:** Organiser opens Payouts → generates the event payout → the amount matches Reports to the penny → marks it paid.

## 9. Content inventory (as shipped)

- 3 staff accounts (one per role), 7 categories, 6 venues, 6 events (Nov–Dec 2026), 15 ticket tiers, 14 line-up entries.
- 6 opening bookings (113 individual tickets) including the Warehouse Disco group order that sells out the Early Bird tier (100/100), so sold-out handling is visible from the first sign-in.
- Organisation settings for Manchester Nights Collective, including payout destination and a 0% platform fee.

## 10. Risks & mitigations

| Risk | Mitigation |
|---|---|
| Overselling across box office + online channels | One capacity ledger (`ticket_tiers.capacity_sold`); check-and-decrement is synchronous in a single handler turn, so channels cannot interleave |
| Duplicate admission at the door | One row per ticket unit with a unique code; status flips to `checked_in` atomically and every later scan conflicts with the original timestamp |
| Payout disputes | The payout line shows gross, fee and amount; the fee is a stored, visible 0 in v1.0, and cancelled bookings are excluded by rule |
| Over-privileged door accounts | Role guards on every write route; door role is read + check-in only (verified 403) |
| Capacity edited below sales | Tier update rejects any capacity below `capacity_sold` with 409 |

## 11. Roadmap

- **v1.1** — Bank payout execution against the existing payout references; per-staff activity audit trail.
- **v1.2** — Guest-list and complimentary ticket types; door offline mode with later sync.
- **v1.3** — Multi-organisation tenancy for agency-managed promoters; scheduled on-sale times per tier.
- **v2.0** — Dynamic tier pricing windows and promoter CRM (repeat-buyer segments from the booking ledger).

## 12. Definition of done — met for v1.0

- [x] All 14 dashboard views built and wired to the API via `fetch`
- [x] All 36 API endpoints implemented; the ticketing, door and payout rules live-tested (31 checks in VERIFICATION.md)
- [x] Capacity decremented and restored exactly; single-admission check-in proven; payout equals confirmed revenue to the penny
- [x] One screenshot per view, visually checked (14 PNGs at 1440×900)
- [x] PRD, TRD, README and PROJECT-DETAILS complete and consistent with the as-built system
