"use strict";
// Payouts. Rule (v1.0, no hidden deductions): a payout for an event equals
// the full gross revenue of its confirmed bookings at the moment the
// payout is generated. The platform fee is 0, so
// amount_pence = gross_pence - fee_pence = gross_pence exactly.
// Cancelled bookings never count towards a payout.
const { getDb } = require("../db");
const { ok, fail, readBody } = require("../utils/respond");
const { gbp } = require("../utils/respond");
const { requireAuth, requireRole } = require("../middleware/auth");
const { idParam } = require("../middleware/validate");
const { payoutReference } = require("../utils/tokens");
function shape(db, p) {
  const ev = db.prepare("SELECT title FROM events WHERE id = ?").get(p.event_id);
  return { id: p.id, reference: p.reference, eventId: p.event_id, eventTitle: ev ? ev.title : "", grossPence: p.gross_pence, grossGbp: gbp(p.gross_pence), feePence: p.fee_pence, feeGbp: gbp(p.fee_pence), amountPence: p.amount_pence, amountGbp: gbp(p.amount_pence), bookingCount: p.booking_count, status: p.status, paidAt: p.paid_at, createdAt: p.created_at };
}
function list(req, res) { const db = getDb(); return ok(res, { payouts: db.prepare("SELECT * FROM payouts ORDER BY id DESC").all().map((p) => shape(db, p)) }); }
async function create(req, res) {
  const body = await readBody(req);
  const eventId = idParam(body.eventId);
  if (!eventId) return fail(res, 422, "VALIDATION", "eventId is required.");
  const db = getDb();
  if (!db.prepare("SELECT id FROM events WHERE id = ?").get(eventId)) return fail(res, 404, "NOT_FOUND", "Event not found.");
  const agg = db.prepare("SELECT COALESCE(SUM(total_pence),0) AS gross, COUNT(*) AS n FROM bookings WHERE event_id = ? AND status = 'confirmed'").get(eventId);
  const fee = 0;
  const info = db.prepare("INSERT INTO payouts (reference, event_id, gross_pence, fee_pence, amount_pence, booking_count, created_by) VALUES (?, ?, ?, ?, ?, ?, ?)").run(payoutReference(), eventId, agg.gross, fee, agg.gross - fee, agg.n, req.user.id);
  return ok(res, { payout: shape(db, db.prepare("SELECT * FROM payouts WHERE id = ?").get(info.lastInsertRowid)) }, 201);
}
function detail(req, res, params) {
  const db = getDb(); const id = idParam(params.id);
  const row = id && db.prepare("SELECT * FROM payouts WHERE id = ?").get(id);
  if (!row) return fail(res, 404, "NOT_FOUND", "Payout not found.");
  return ok(res, { payout: shape(db, row) });
}
function markPaid(req, res, params) {
  const db = getDb(); const id = idParam(params.id);
  const row = id && db.prepare("SELECT * FROM payouts WHERE id = ?").get(id);
  if (!row) return fail(res, 404, "NOT_FOUND", "Payout not found.");
  if (row.status === "paid") return fail(res, 409, "ALREADY_PAID", "This payout has already been marked as paid.");
  db.prepare("UPDATE payouts SET status = 'paid', paid_at = datetime('now') WHERE id = ?").run(id);
  return ok(res, { payout: shape(db, db.prepare("SELECT * FROM payouts WHERE id = ?").get(id)) });
}
module.exports = [
  ["GET", "/api/v1/payouts", requireAuth, list],
  ["POST", "/api/v1/payouts", requireAuth, requireRole("organiser"), create],
  ["GET", "/api/v1/payouts/:id", requireAuth, detail],
  ["PATCH", "/api/v1/payouts/:id/pay", requireAuth, requireRole("organiser"), markPaid],
];
