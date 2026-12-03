"use strict";
// Live end-to-end tests for EventBook — Event Organiser SaaS.
// Run:  node tests/run-tests.js   (starts its own server on a fresh DB)
// Covers: login + roles, booking with EB- reference and server-computed
// total, per-ticket EBT- codes, capacity decrement, 409
// INSUFFICIENT_CAPACITY, 409 SOLD_OUT, cancellation restoring capacity
// exactly, single-admission check-in (second scan -> 409
// ALREADY_CHECKED_IN) and the payout rule (amount = confirmed revenue,
// fee = 0, nothing hidden).
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const http = require("node:http");

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "eb-organiser-test-"));
process.env.DB_PATH = path.join(tmp, "test.sqlite");
process.env.PORT = "4199";
const { createApp } = require("../backend/src/app");
const { closeDb } = require("../backend/src/db");
const server = http.createServer(createApp());
const BASE = "http://127.0.0.1:4199/api/v1";
let passed = 0, failed = 0;
function check(name, cond, detail) {
  if (cond) { passed++; console.log("PASS  " + name + (detail ? "  — " + detail : "")); }
  else { failed++; console.log("FAIL  " + name + (detail ? "  — " + detail : "")); }
}
async function call(method, p, token, body) {
  const r = await fetch(BASE + p, { method, headers: { "Content-Type": "application/json", ...(token ? { Authorization: "Bearer " + token } : {}) }, body: body ? JSON.stringify(body) : undefined });
  return { status: r.status, json: await r.json().catch(() => ({})) };
}
(async () => {
  await new Promise((res) => server.listen(4199, res));
  try {
    const health = await (await fetch("http://127.0.0.1:4199/health")).json();
    check("health endpoint", health.ok && health.data.eventsLoaded === 6, JSON.stringify(health.data));

    const bad = await call("POST", "/auth/login", null, { email: "nia.patel@eventbook.co.uk", password: "wrong-password" });
    check("wrong password -> 401", bad.status === 401, "status " + bad.status);

    const org = await call("POST", "/auth/login", null, { email: "nia.patel@eventbook.co.uk", password: "Events2026!" });
    check("organiser login", org.status === 200 && org.json.data.user.role === "organiser", org.json.data.user.email + " / " + org.json.data.user.role);
    const box = await call("POST", "/auth/login", null, { email: "tom.reilly@eventbook.co.uk", password: "Tickets2026!" });
    check("box-office login", box.status === 200 && box.json.data.user.role === "box-office", box.json.data.user.role);
    const door = await call("POST", "/auth/login", null, { email: "jade.okafor@eventbook.co.uk", password: "Door2026!" });
    check("door login", door.status === 200 && door.json.data.user.role === "door", door.json.data.user.role);
    const OT = org.json.data.token, BT = box.json.data.token, DT = door.json.data.token;

    const noAuth = await call("GET", "/events", null);
    check("no token -> 401", noAuth.status === 401, "status " + noAuth.status);
    const doorCreate = await call("POST", "/events", DT, { title: "Nope", categoryId: 1, venueId: 1, eventDate: "2026-12-20", startTime: "20:00" });
    check("door role cannot create event -> 403", doorCreate.status === 403, "status " + doorCreate.status);

    const events = await call("GET", "/events", OT);
    check("event list", events.json.data.events.length === 6, events.json.data.events.length + " events");
    const disco = events.json.data.events.find((e) => e.title.includes("Warehouse Disco"));
    const indie = events.json.data.events.find((e) => e.title.includes("Indie Nights"));
    const earlyBird = disco.tiers.find((t) => t.name === "Early Bird");
    check("seeded Early Bird tier is sold out", earlyBird.capacitySold === 100 && earlyBird.capacityTotal === 100 && earlyBird.soldOut, "sold " + earlyBird.capacitySold + "/" + earlyBird.capacityTotal);
    const ga = indie.tiers.find((t) => t.name === "General Admission");
    const front = indie.tiers.find((t) => t.name === "Front Row Standing");
    console.log("  Indie Nights before booking: GA remaining=" + ga.remaining + " FrontRow remaining=" + front.remaining);

    // Booking: 2 x GA (£18) + 1 x Front Row (£28) = £64.00 server-computed.
    const bk = await call("POST", "/bookings", BT, { eventId: indie.id, attendeeName: "Test Buyer", attendeeEmail: "buyer@example.co.uk", items: [{ tierId: ga.id, quantity: 2 }, { tierId: front.id, quantity: 1 }] });
    const booking = bk.json.data.booking;
    check("booking created 201", bk.status === 201, "status " + bk.status);
    check("booking reference is EB-", /^EB-[0-9A-F]{6}$/.test(booking.reference), booking.reference);
    check("server-computed total £64.00", booking.totalPence === 6400 && booking.totalGbp === "£64.00", booking.totalGbp + " (" + booking.totalPence + "p)");
    check("3 ticket codes issued, all EBT-", booking.tickets.length === 3 && booking.tickets.every((t) => /^EBT-[0-9A-F]{6}-[0-9A-F]{4}$/.test(t.code)), booking.tickets.map((t) => t.code).join(", "));
    check("ticket codes unique", new Set(booking.tickets.map((t) => t.code)).size === 3, "3 distinct codes");

    const after = await call("GET", "/events/" + indie.id, OT);
    const ga2 = after.json.data.event.tiers.find((t) => t.name === "General Admission");
    const front2 = after.json.data.event.tiers.find((t) => t.name === "Front Row Standing");
    check("capacity decremented (GA -2, FrontRow -1)", ga2.remaining === ga.remaining - 2 && front2.remaining === front.remaining - 1, "GA " + ga.remaining + "->" + ga2.remaining + ", FrontRow " + front.remaining + "->" + front2.remaining);

    const over = await call("POST", "/bookings", BT, { eventId: indie.id, attendeeName: "Too Many", items: [{ tierId: ga2.id, quantity: ga2.remaining + 1 }] });
    check("over-capacity booking -> 409 INSUFFICIENT_CAPACITY", over.status === 409 && over.json.error.code === "INSUFFICIENT_CAPACITY", over.status + " " + (over.json.error && over.json.error.code) + " — " + (over.json.error && over.json.error.message));
    const soldOut = await call("POST", "/bookings", BT, { eventId: disco.id, attendeeName: "Late Buyer", items: [{ tierId: earlyBird.id, quantity: 1 }] });
    check("sold-out tier booking -> 409 SOLD_OUT", soldOut.status === 409 && soldOut.json.error.code === "SOLD_OUT", soldOut.status + " " + (soldOut.json.error && soldOut.json.error.code));

    // Check-in: first scan admits, second scan of the same code is refused.
    const code = booking.tickets[0].code;
    const look = await call("GET", "/checkin/lookup?code=" + code, DT);
    check("door lookup finds ticket", look.status === 200 && look.json.data.ticket.reference === booking.reference, look.json.data.ticket.eventTitle + " · " + look.json.data.ticket.tierName);
    const in1 = await call("POST", "/checkin", DT, { code });
    check("first check-in succeeds", in1.status === 200 && !!in1.json.data.checkedIn.checkedInAt, code + " admitted at " + (in1.json.data.checkedIn && in1.json.data.checkedIn.checkedInAt));
    const in2 = await call("POST", "/checkin", DT, { code });
    check("second check-in of same code -> 409 ALREADY_CHECKED_IN", in2.status === 409 && in2.json.error.code === "ALREADY_CHECKED_IN", in2.status + " " + (in2.json.error && in2.json.error.code) + " — " + (in2.json.error && in2.json.error.message));
    const stats = await call("GET", "/events/" + indie.id + "/checkin-stats", DT);
    check("check-in stats show 1 admitted", stats.json.data.checkedIn >= 1, "checkedIn=" + stats.json.data.checkedIn + " issued=" + stats.json.data.ticketsIssued);

    // Cancel a separate booking and verify capacity is restored exactly.
    const bk2 = await call("POST", "/bookings", BT, { eventId: indie.id, attendeeName: "Cancel Me", items: [{ tierId: ga.id, quantity: 2 }] });
    const mid = await call("GET", "/events/" + indie.id, OT);
    const gaMid = mid.json.data.event.tiers.find((t) => t.name === "General Admission");
    const cx = await call("PATCH", "/bookings/" + bk2.json.data.booking.id + "/cancel", BT);
    check("cancel succeeds", cx.status === 200 && cx.json.data.booking.status === "cancelled", bk2.json.data.booking.reference + " -> cancelled");
    const restored = await call("GET", "/events/" + indie.id, OT);
    const ga3 = restored.json.data.event.tiers.find((t) => t.name === "General Admission");
    check("cancel restores capacity exactly (+2)", ga3.remaining === gaMid.remaining + 2 && ga3.remaining === ga2.remaining, "before-cancel remaining=" + gaMid.remaining + ", after=" + ga3.remaining);
    const voidScan = await call("POST", "/checkin", DT, { code: bk2.json.data.booking.tickets[0].code });
    check("cancelled ticket refused at door -> 409 TICKET_VOID", voidScan.status === 409 && voidScan.json.error.code === "TICKET_VOID", voidScan.status + " " + (voidScan.json.error && voidScan.json.error.code));

    // Payout rule: amount = sum of confirmed booking totals, fee = 0.
    const reports = await call("GET", "/reports/summary", OT);
    const indieReport = reports.json.data.byEvent.find((e) => e.eventId === indie.id);
    const payout = await call("POST", "/payouts", OT, { eventId: indie.id });
    const po = payout.json.data.payout;
    check("payout created with PO- reference", payout.status === 201 && /^PO-[0-9A-F]{6}$/.test(po.reference), po.reference);
    check("payout amount equals confirmed revenue exactly", po.amountPence === indieReport.revenuePence && po.grossPence === indieReport.revenuePence, "payout " + po.amountGbp + " = revenue " + indieReport.revenueGbp + " (" + po.amountPence + "p)");
    check("payout fee is zero — nothing hidden", po.feePence === 0 && po.amountPence === po.grossPence - po.feePence, "fee " + po.feeGbp);
    const pay = await call("PATCH", "/payouts/" + po.id + "/pay", OT);
    check("payout marked paid", pay.status === 200 && pay.json.data.payout.status === "paid" && !!pay.json.data.payout.paidAt, "paidAt " + pay.json.data.payout.paidAt);

    const dash = await call("GET", "/dashboard", OT);
    check("dashboard aggregates", dash.json.data.stats.eventsTotal === 6 && dash.json.data.stats.ticketsSold > 100, "ticketsSold=" + dash.json.data.stats.ticketsSold + " revenue=" + dash.json.data.stats.grossRevenueGbp);
    const attendees = await call("GET", "/attendees?eventId=" + indie.id, OT);
    check("attendee list", attendees.status === 200 && attendees.json.data.totalAttendees >= 3, attendees.json.data.totalAttendees + " attendees, " + attendees.json.data.totalTickets + " tickets");
    const settings = await call("GET", "/settings", OT);
    check("settings readable", settings.json.data.settings.organisation_name === "Manchester Nights Collective", settings.json.data.settings.organisation_name);
  } finally {
    await new Promise((res) => server.close(res));
    closeDb();
    try { fs.rmSync(tmp, { recursive: true, force: true }); } catch {}
  }
  console.log("\nRESULT: " + passed + " passed, " + failed + " failed");
  process.exit(failed ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
