"use strict";
// Shared API shapes for events, tiers, bookings and tickets.
const { gbp } = require("./respond");
function tierShape(t) {
  const remaining = t.capacity_total - t.capacity_sold;
  return { id: t.id, eventId: t.event_id, name: t.name, description: t.description, pricePence: t.price_pence, priceGbp: gbp(t.price_pence), capacityTotal: t.capacity_total, capacitySold: t.capacity_sold, remaining, soldOut: remaining <= 0 };
}
function eventShape(db, e) {
  const cat = db.prepare("SELECT name FROM categories WHERE id = ?").get(e.category_id);
  const ven = db.prepare("SELECT * FROM venues WHERE id = ?").get(e.venue_id);
  const tiers = db.prepare("SELECT * FROM ticket_tiers WHERE event_id = ? ORDER BY sort_order, id").all(e.id).map(tierShape);
  const sold = tiers.reduce((s, t) => s + t.capacitySold, 0);
  const capacity = tiers.reduce((s, t) => s + t.capacityTotal, 0);
  const revenue = db.prepare("SELECT COALESCE(SUM(total_pence),0) AS n FROM bookings WHERE event_id = ? AND status = 'confirmed'").get(e.id).n;
  const checkedIn = db.prepare("SELECT COUNT(*) AS n FROM tickets tk JOIN bookings b ON b.id = tk.booking_id WHERE b.event_id = ? AND tk.status = 'checked_in'").get(e.id).n;
  return {
    id: e.id, title: e.title, category: cat ? cat.name : "", categoryId: e.category_id,
    venue: ven ? { id: ven.id, name: ven.name, area: ven.area, address: ven.address, postcode: ven.postcode, capacity: ven.capacity, accessInfo: ven.access_info } : null,
    venueId: e.venue_id, description: e.description, date: e.event_date, startTime: e.start_time,
    doorsTime: e.doors_time, endTime: e.end_time, ageGuidance: e.age_guidance,
    featured: !!e.featured, status: e.status, tiers, ticketsSold: sold, capacityTotal: capacity,
    revenuePence: revenue, revenueGbp: gbp(revenue), checkedIn,
    lineup: db.prepare("SELECT * FROM event_lineup WHERE event_id = ? ORDER BY sort_order, id").all(e.id).map((l) => ({ id: l.id, actName: l.act_name, stage: l.stage, setTime: l.set_time, note: l.note })),
    createdAt: e.created_at,
  };
}
function bookingShape(db, b) {
  const items = db.prepare("SELECT bi.*, t.name AS tier_name FROM booking_items bi JOIN ticket_tiers t ON t.id = bi.tier_id WHERE bi.booking_id = ? ORDER BY bi.id").all(b.id)
    .map((i) => ({ id: i.id, tierId: i.tier_id, tierName: i.tier_name, quantity: i.quantity, unitPricePence: i.unit_price_pence, unitPriceGbp: gbp(i.unit_price_pence), lineTotalPence: i.unit_price_pence * i.quantity, lineTotalGbp: gbp(i.unit_price_pence * i.quantity) }));
  const tickets = db.prepare("SELECT tk.*, t.name AS tier_name FROM tickets tk JOIN ticket_tiers t ON t.id = tk.tier_id WHERE tk.booking_id = ? ORDER BY tk.id").all(b.id)
    .map((t) => ({ id: t.id, code: t.code, tierName: t.tier_name, tierId: t.tier_id, status: t.status, checkedInAt: t.checked_in_at, qrPayload: "EVENTBOOK://" + t.code + "/" + b.reference }));
  const ev = db.prepare("SELECT id, title, event_date, start_time FROM events WHERE id = ?").get(b.event_id);
  return { id: b.id, reference: b.reference, status: b.status, attendeeName: b.attendee_name, attendeeEmail: b.attendee_email, channel: b.channel, totalPence: b.total_pence, totalGbp: gbp(b.total_pence), ticketCount: tickets.length, items, tickets, event: ev ? { id: ev.id, title: ev.title, date: ev.event_date, startTime: ev.start_time } : null, createdAt: b.created_at };
}
module.exports = { tierShape, eventShape, bookingShape };
