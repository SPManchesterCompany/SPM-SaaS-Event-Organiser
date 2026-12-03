"use strict";
const { getDb } = require("../db");
const { ok } = require("../utils/respond");
const { gbp } = require("../utils/respond");
const { requireAuth } = require("../middleware/auth");
const { eventShape } = require("../utils/shapes");
function dashboard(req, res) {
  const db = getDb();
  const gross = db.prepare("SELECT COALESCE(SUM(total_pence),0) AS n FROM bookings WHERE status = 'confirmed'").get().n;
  const upcoming = db.prepare("SELECT * FROM events WHERE status = 'published' AND event_date >= date('now') ORDER BY event_date LIMIT 5").all().map((e) => eventShape(db, e));
  const recent = db.prepare("SELECT b.reference, b.attendee_name, b.total_pence, b.created_at, e.title FROM bookings b JOIN events e ON e.id = b.event_id WHERE b.status = 'confirmed' ORDER BY b.id DESC LIMIT 6").all()
    .map((r) => ({ reference: r.reference, attendeeName: r.attendee_name, eventTitle: r.title, totalGbp: gbp(r.total_pence), createdAt: r.created_at }));
  const pendingPayouts = db.prepare("SELECT COALESCE(SUM(amount_pence),0) AS n FROM payouts WHERE status = 'pending'").get().n;
  return ok(res, {
    stats: {
      eventsPublished: db.prepare("SELECT COUNT(*) AS n FROM events WHERE status = 'published'").get().n,
      eventsTotal: db.prepare("SELECT COUNT(*) AS n FROM events").get().n,
      venues: db.prepare("SELECT COUNT(*) AS n FROM venues WHERE active = 1").get().n,
      ticketsSold: db.prepare("SELECT COALESCE(SUM(capacity_sold),0) AS n FROM ticket_tiers").get().n,
      ticketsCheckedIn: db.prepare("SELECT COUNT(*) AS n FROM tickets WHERE status = 'checked_in'").get().n,
      confirmedBookings: db.prepare("SELECT COUNT(*) AS n FROM bookings WHERE status = 'confirmed'").get().n,
      grossRevenuePence: gross, grossRevenueGbp: gbp(gross),
      pendingPayoutPence: pendingPayouts, pendingPayoutGbp: gbp(pendingPayouts),
    },
    upcoming, recentBookings: recent,
  });
}
module.exports = [["GET", "/api/v1/dashboard", requireAuth, dashboard]];
