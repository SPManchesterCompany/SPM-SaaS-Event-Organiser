"use strict";
// Door check-in desk. A ticket code admits exactly once: the first scan
// marks the ticket checked_in; every later scan of the same code returns
// 409 ALREADY_CHECKED_IN with the original admission time.
const { getDb } = require("../db");
const { ok, fail, readBody } = require("../utils/respond");
const { requireAuth } = require("../middleware/auth");
const { idParam } = require("../middleware/validate");
function lookup(req, res) {
  const code = String(req.query.code || "").trim().toUpperCase();
  if (!code) return fail(res, 422, "VALIDATION", "A ticket code is required.");
  const db = getDb();
  const t = db.prepare("SELECT tk.*, b.reference, b.attendee_name, b.status AS booking_status, e.title AS event_title, e.event_date, tt.name AS tier_name FROM tickets tk JOIN bookings b ON b.id = tk.booking_id JOIN events e ON e.id = b.event_id JOIN ticket_tiers tt ON tt.id = tk.tier_id WHERE UPPER(tk.code) = ?").get(code);
  if (!t) return fail(res, 404, "TICKET_NOT_FOUND", "No ticket matches code " + code + ".");
  return ok(res, { ticket: { code: t.code, status: t.status, checkedInAt: t.checked_in_at, reference: t.reference, attendeeName: t.attendee_name, bookingStatus: t.booking_status, eventTitle: t.event_title, eventDate: t.event_date, tierName: t.tier_name, qrPayload: "EVENTBOOK://" + t.code + "/" + t.reference } });
}
async function checkin(req, res) {
  const body = await readBody(req);
  const code = String(body.code || "").trim().toUpperCase();
  if (!code) return fail(res, 422, "VALIDATION", "A ticket code is required.");
  const db = getDb();
  const t = db.prepare("SELECT tk.*, b.reference, b.attendee_name, b.status AS booking_status, e.title AS event_title, tt.name AS tier_name FROM tickets tk JOIN bookings b ON b.id = tk.booking_id JOIN events e ON e.id = b.event_id JOIN ticket_tiers tt ON tt.id = tk.tier_id WHERE UPPER(tk.code) = ?").get(code);
  if (!t) return fail(res, 404, "TICKET_NOT_FOUND", "No ticket matches code " + code + ".");
  if (t.booking_status === "cancelled" || t.status === "void") return fail(res, 409, "TICKET_VOID", "This ticket belongs to a cancelled booking and is no longer valid.");
  if (t.status === "checked_in") return fail(res, 409, "ALREADY_CHECKED_IN", "Ticket " + t.code + " was already checked in at " + t.checked_in_at + ".");
  db.prepare("UPDATE tickets SET status = 'checked_in', checked_in_at = datetime('now'), checked_in_by = ? WHERE id = ?").run(req.user.id, t.id);
  const updated = db.prepare("SELECT checked_in_at FROM tickets WHERE id = ?").get(t.id);
  return ok(res, { checkedIn: { code: t.code, reference: t.reference, attendeeName: t.attendee_name, eventTitle: t.event_title, tierName: t.tier_name, checkedInAt: updated.checked_in_at, admittedBy: req.user.fullName } });
}
function stats(req, res, params) {
  const db = getDb(); const id = idParam(params.id);
  const ev = id && db.prepare("SELECT * FROM events WHERE id = ?").get(id);
  if (!ev) return fail(res, 404, "NOT_FOUND", "Event not found.");
  const total = db.prepare("SELECT COUNT(*) AS n FROM tickets tk JOIN bookings b ON b.id = tk.booking_id WHERE b.event_id = ? AND b.status = 'confirmed'").get(id).n;
  const inCount = db.prepare("SELECT COUNT(*) AS n FROM tickets tk JOIN bookings b ON b.id = tk.booking_id WHERE b.event_id = ? AND tk.status = 'checked_in'").get(id).n;
  const recent = db.prepare("SELECT tk.code, tk.checked_in_at, b.attendee_name, tt.name AS tier_name FROM tickets tk JOIN bookings b ON b.id = tk.booking_id JOIN ticket_tiers tt ON tt.id = tk.tier_id WHERE b.event_id = ? AND tk.status = 'checked_in' ORDER BY tk.checked_in_at DESC LIMIT 20").all(id)
    .map((r) => ({ code: r.code, checkedInAt: r.checked_in_at, attendeeName: r.attendee_name, tierName: r.tier_name }));
  return ok(res, { eventId: id, eventTitle: ev.title, ticketsIssued: total, checkedIn: inCount, awaiting: total - inCount, recent });
}
module.exports = [
  ["GET", "/api/v1/checkin/lookup", requireAuth, lookup],
  ["POST", "/api/v1/checkin", requireAuth, checkin],
  ["GET", "/api/v1/events/:id/checkin-stats", requireAuth, stats],
];
