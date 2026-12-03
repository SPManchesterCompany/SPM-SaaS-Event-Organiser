"use strict";
// Sales reporting across the programme.
const { getDb } = require("../db");
const { ok } = require("../utils/respond");
const { gbp } = require("../utils/respond");
const { requireAuth } = require("../middleware/auth");
const { eventShape } = require("../utils/shapes");
function summary(req, res) {
  const db = getDb();
  const gross = db.prepare("SELECT COALESCE(SUM(total_pence),0) AS n FROM bookings WHERE status = 'confirmed'").get().n;
  const bookings = db.prepare("SELECT COUNT(*) AS n FROM bookings WHERE status = 'confirmed'").get().n;
  const cancelled = db.prepare("SELECT COUNT(*) AS n FROM bookings WHERE status = 'cancelled'").get().n;
  const ticketsSold = db.prepare("SELECT COALESCE(SUM(capacity_sold),0) AS n FROM ticket_tiers").get().n;
  const checkedIn = db.prepare("SELECT COUNT(*) AS n FROM tickets WHERE status = 'checked_in'").get().n;
  const byEvent = db.prepare("SELECT * FROM events ORDER BY event_date").all().map((e) => { const s = eventShape(db, e); return { eventId: s.id, title: s.title, date: s.date, status: s.status, ticketsSold: s.ticketsSold, capacityTotal: s.capacityTotal, revenuePence: s.revenuePence, revenueGbp: s.revenueGbp, checkedIn: s.checkedIn }; });
  const byTier = db.prepare("SELECT tt.name, e.title AS event_title, tt.price_pence, tt.capacity_total, tt.capacity_sold, (tt.price_pence * tt.capacity_sold) AS revenue FROM ticket_tiers tt JOIN events e ON e.id = tt.event_id ORDER BY revenue DESC").all()
    .map((r) => ({ tierName: r.name, eventTitle: r.event_title, priceGbp: gbp(r.price_pence), capacityTotal: r.capacity_total, capacitySold: r.capacity_sold, revenuePence: r.revenue, revenueGbp: gbp(r.revenue) }));
  const byChannel = db.prepare("SELECT channel, COUNT(*) AS bookings, COALESCE(SUM(total_pence),0) AS revenue FROM bookings WHERE status = 'confirmed' GROUP BY channel").all()
    .map((r) => ({ channel: r.channel, bookings: r.bookings, revenuePence: r.revenue, revenueGbp: gbp(r.revenue) }));
  return ok(res, { grossRevenuePence: gross, grossRevenueGbp: gbp(gross), confirmedBookings: bookings, cancelledBookings: cancelled, ticketsSold, ticketsCheckedIn: checkedIn, byEvent, byTier, byChannel });
}
function sales(req, res) {
  const db = getDb();
  const rows = db.prepare("SELECT date(b.created_at) AS day, COUNT(*) AS bookings, COALESCE(SUM(b.total_pence),0) AS revenue FROM bookings b WHERE b.status = 'confirmed' GROUP BY day ORDER BY day").all()
    .map((r) => ({ date: r.day, bookings: r.bookings, revenuePence: r.revenue, revenueGbp: gbp(r.revenue) }));
  return ok(res, { days: rows });
}
module.exports = [
  ["GET", "/api/v1/reports/summary", requireAuth, summary],
  ["GET", "/api/v1/reports/sales", requireAuth, sales],
];
