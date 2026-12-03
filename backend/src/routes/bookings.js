"use strict";
// Box-office booking routes. The capacity rule lives here and matches the
// EventBook Tickets app exactly: a booking can never take a tier past its
// capacity. Check and decrement run synchronously in one handler turn
// (node:sqlite is synchronous), so requests cannot interleave. Every
// ticket unit gets its own tickets row with a unique EBT- door code.
const { getDb } = require("../db");
const { ok, fail, readBody } = require("../utils/respond");
const { requireAuth, requireRole } = require("../middleware/auth");
const { idParam } = require("../middleware/validate");
const { bookingReference, ticketCode } = require("../utils/tokens");
const { bookingShape } = require("../utils/shapes");
async function create(req, res) {
  const body = await readBody(req);
  const eventId = idParam(body.eventId);
  if (!eventId) return fail(res, 422, "VALIDATION", "eventId is required.");
  if (!Array.isArray(body.items) || body.items.length === 0) return fail(res, 422, "VALIDATION", "Choose at least one ticket tier and quantity.");
  const db = getDb();
  const event = db.prepare("SELECT * FROM events WHERE id = ? AND status = 'published'").get(eventId);
  if (!event) return fail(res, 404, "NOT_FOUND", "Event not found or not on sale.");
  const lines = [];
  for (const item of body.items) {
    const tierId = idParam(item && item.tierId);
    const quantity = Number(item && item.quantity);
    if (!tierId || !Number.isInteger(quantity) || quantity < 1 || quantity > 200) return fail(res, 422, "VALIDATION", "Each ticket line needs a tier and a quantity between 1 and 200.");
    const tier = db.prepare("SELECT * FROM ticket_tiers WHERE id = ? AND event_id = ?").get(tierId, eventId);
    if (!tier) return fail(res, 422, "VALIDATION", "A chosen ticket tier does not belong to this event.");
    lines.push({ tier, quantity });
  }
  for (const { tier, quantity } of lines) {
    const remaining = tier.capacity_total - tier.capacity_sold;
    if (remaining <= 0) return fail(res, 409, "SOLD_OUT", tier.name + " tickets are sold out for this event. Please choose another tier.");
    if (quantity > remaining) return fail(res, 409, "INSUFFICIENT_CAPACITY", "Only " + remaining + " " + tier.name + " ticket" + (remaining === 1 ? "" : "s") + " remaining — please reduce the quantity.");
  }
  const totalPence = lines.reduce((sum, { tier, quantity }) => sum + tier.price_pence * quantity, 0);
  const reference = bookingReference();
  const info = db.prepare("INSERT INTO bookings (reference, event_id, total_pence, attendee_name, attendee_email, channel, created_by) VALUES (?, ?, ?, ?, ?, ?, ?)")
    .run(reference, eventId, totalPence, String(body.attendeeName || "Box office sale"), String(body.attendeeEmail || ""), String(body.channel || "box-office"), req.user.id);
  const bookingId = info.lastInsertRowid;
  const itemStmt = db.prepare("INSERT INTO booking_items (booking_id, tier_id, quantity, unit_price_pence) VALUES (?, ?, ?, ?)");
  const soldStmt = db.prepare("UPDATE ticket_tiers SET capacity_sold = capacity_sold + ? WHERE id = ?");
  const ticketStmt = db.prepare("INSERT INTO tickets (booking_id, tier_id, code) VALUES (?, ?, ?)");
  for (const { tier, quantity } of lines) {
    itemStmt.run(bookingId, tier.id, quantity, tier.price_pence);
    soldStmt.run(quantity, tier.id);
    for (let i = 0; i < quantity; i++) ticketStmt.run(bookingId, tier.id, ticketCode(reference));
  }
  return ok(res, { booking: bookingShape(db, db.prepare("SELECT * FROM bookings WHERE id = ?").get(bookingId)) }, 201);
}
function list(req, res) {
  const db = getDb();
  let rows = db.prepare("SELECT b.* FROM bookings b JOIN events e ON e.id = b.event_id ORDER BY b.id DESC").all();
  if (req.query.eventId) rows = rows.filter((r) => r.event_id === Number(req.query.eventId));
  if (req.query.status) rows = rows.filter((r) => r.status === req.query.status);
  if (req.query.search) { const q = req.query.search.toLowerCase(); rows = rows.filter((r) => r.reference.toLowerCase().includes(q) || r.attendee_name.toLowerCase().includes(q) || r.attendee_email.toLowerCase().includes(q)); }
  return ok(res, { bookings: rows.map((r) => bookingShape(db, r)) });
}
function detail(req, res, params) {
  const db = getDb(); const id = idParam(params.id);
  const row = id && db.prepare("SELECT * FROM bookings WHERE id = ?").get(id);
  if (!row) return fail(res, 404, "NOT_FOUND", "Booking not found.");
  return ok(res, { booking: bookingShape(db, row) });
}
function cancel(req, res, params) {
  const db = getDb(); const id = idParam(params.id);
  const row = id && db.prepare("SELECT * FROM bookings WHERE id = ?").get(id);
  if (!row) return fail(res, 404, "NOT_FOUND", "Booking not found.");
  if (row.status === "cancelled") return fail(res, 409, "ALREADY_CANCELLED", "This booking is already cancelled.");
  const checkedIn = db.prepare("SELECT COUNT(*) AS n FROM tickets WHERE booking_id = ? AND status = 'checked_in'").get(id).n;
  if (checkedIn > 0) return fail(res, 409, "ALREADY_CHECKED_IN", "Tickets from this booking have already been checked in and cannot be cancelled.");
  const items = db.prepare("SELECT * FROM booking_items WHERE booking_id = ?").all(id);
  const restore = db.prepare("UPDATE ticket_tiers SET capacity_sold = MAX(0, capacity_sold - ?) WHERE id = ?");
  for (const item of items) restore.run(item.quantity, item.tier_id);
  db.prepare("UPDATE tickets SET status = 'void' WHERE booking_id = ?").run(id);
  db.prepare("UPDATE bookings SET status = 'cancelled', updated_at = datetime('now') WHERE id = ?").run(id);
  return ok(res, { booking: bookingShape(db, db.prepare("SELECT * FROM bookings WHERE id = ?").get(id)) });
}
module.exports = [
  ["POST", "/api/v1/bookings", requireAuth, requireRole("organiser", "box-office"), create],
  ["GET", "/api/v1/bookings", requireAuth, list],
  ["GET", "/api/v1/bookings/:id", requireAuth, detail],
  ["PATCH", "/api/v1/bookings/:id/cancel", requireAuth, requireRole("organiser", "box-office"), cancel],
];
