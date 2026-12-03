"use strict";
// Attendee list: one row per confirmed booking, with ticket and door state.
const { getDb } = require("../db");
const { ok, fail } = require("../utils/respond");
const { requireAuth } = require("../middleware/auth");
function list(req, res) {
  const db = getDb();
  const eventId = Number(req.query.eventId || 0);
  if (!eventId) return fail(res, 422, "VALIDATION", "eventId query parameter is required.");
  if (!db.prepare("SELECT id FROM events WHERE id = ?").get(eventId)) return fail(res, 404, "NOT_FOUND", "Event not found.");
  const rows = db.prepare("SELECT * FROM bookings WHERE event_id = ? AND status = 'confirmed' ORDER BY attendee_name").all(eventId);
  const attendees = rows.map((b) => {
    const total = db.prepare("SELECT COUNT(*) AS n FROM tickets WHERE booking_id = ?").get(b.id).n;
    const inCount = db.prepare("SELECT COUNT(*) AS n FROM tickets WHERE booking_id = ? AND status = 'checked_in'").get(b.id).n;
    const tiers = db.prepare("SELECT t.name, bi.quantity FROM booking_items bi JOIN ticket_tiers t ON t.id = bi.tier_id WHERE bi.booking_id = ?").all(b.id).map((r) => r.quantity + " × " + r.name).join(", ");
    return { bookingId: b.id, reference: b.reference, attendeeName: b.attendee_name, attendeeEmail: b.attendee_email, tiers, ticketCount: total, checkedIn: inCount, allIn: total > 0 && inCount === total };
  });
  return ok(res, { eventId, attendees, totalAttendees: attendees.length, totalTickets: attendees.reduce((s, a) => s + a.ticketCount, 0), totalCheckedIn: attendees.reduce((s, a) => s + a.checkedIn, 0) });
}
module.exports = [["GET", "/api/v1/attendees", requireAuth, list]];
