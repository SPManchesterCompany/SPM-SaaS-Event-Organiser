"use strict";
// Seeds staff accounts, categories, venues, events, tiers, line-up,
// opening box-office sales (with one ticket row per ticket unit) and
// organisation settings. Safe to run repeatedly: fills empty tables only.
// Usage: node src/seed.js
const { getDb } = require("./db");
const { STAFF, CATEGORIES, VENUES, EVENTS, SEED_BOOKINGS, SETTINGS } = require("./seed-data");
const { hashPassword, bookingReference, ticketCode } = require("./utils/tokens");
function seed(database) {
  const db = database || getDb();
  const count = (t) => db.prepare("SELECT COUNT(*) AS n FROM " + t).get().n;
  if (count("staff_users") === 0) {
    const stmt = db.prepare("INSERT INTO staff_users (full_name, email, phone, role, password_hash) VALUES (?, ?, ?, ?, ?)");
    STAFF.forEach((s) => stmt.run(s[0], s[1], s[2], s[3], hashPassword(s[4])));
  }
  if (count("categories") === 0) {
    const stmt = db.prepare("INSERT INTO categories (name, slug, sort_order) VALUES (?, ?, ?)");
    CATEGORIES.forEach((c) => stmt.run(...c));
  }
  if (count("venues") === 0) {
    const stmt = db.prepare("INSERT INTO venues (name, area, address, postcode, capacity, description, access_info) VALUES (?, ?, ?, ?, ?, ?, ?)");
    VENUES.forEach((v) => stmt.run(...v));
  }
  if (count("events") === 0) {
    const catId = {}, venId = {};
    db.prepare("SELECT id, name FROM categories").all().forEach((r) => { catId[r.name] = r.id; });
    db.prepare("SELECT id, name FROM venues").all().forEach((r) => { venId[r.name] = r.id; });
    const organiserId = db.prepare("SELECT id FROM staff_users WHERE role = 'organiser' ORDER BY id LIMIT 1").get().id;
    const evStmt = db.prepare("INSERT INTO events (title, category_id, venue_id, description, event_date, start_time, doors_time, end_time, age_guidance, featured, status, created_by) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)");
    const luStmt = db.prepare("INSERT INTO event_lineup (event_id, act_name, stage, set_time, note, sort_order) VALUES (?, ?, ?, ?, ?, ?)");
    const tiStmt = db.prepare("INSERT INTO ticket_tiers (event_id, name, description, price_pence, capacity_total, sort_order) VALUES (?, ?, ?, ?, ?, ?)");
    EVENTS.forEach((e) => {
      const info = evStmt.run(e[0], catId[e[1]], db.prepare("SELECT id FROM venues ORDER BY id LIMIT 1 OFFSET ?").get(e[2]).id, e[10], e[3], e[4], e[5], e[6], e[7], e[8], e[9], organiserId);
      const eid = info.lastInsertRowid;
      e[11].forEach((l, i) => luStmt.run(eid, l[0], l[1], l[2], l[3], i + 1));
      e[12].forEach((t, i) => tiStmt.run(eid, t[0], t[1], t[2], t[3], i + 1));
    });
    // Opening sales — created through the same accounting the booking route
    // uses: capacity_sold incremented, one tickets row per ticket unit.
    const boxOfficeId = db.prepare("SELECT id FROM staff_users WHERE role = 'box-office' ORDER BY id LIMIT 1").get().id;
    const eventIds = db.prepare("SELECT id FROM events ORDER BY id").all().map((r) => r.id);
    for (const sb of SEED_BOOKINGS) {
      const eventId = eventIds[sb[0]];
      const reference = bookingReference();
      let total = 0; const lines = [];
      for (const [tierName, qty] of sb[3]) {
        const tier = db.prepare("SELECT * FROM ticket_tiers WHERE event_id = ? AND name = ?").get(eventId, tierName);
        total += tier.price_pence * qty; lines.push({ tier, qty });
      }
      const bInfo = db.prepare("INSERT INTO bookings (reference, event_id, total_pence, attendee_name, attendee_email, channel, created_by) VALUES (?, ?, ?, ?, ?, ?, ?)")
        .run(reference, eventId, total, sb[1], sb[2], sb[4], boxOfficeId);
      const bid = bInfo.lastInsertRowid;
      for (const { tier, qty } of lines) {
        db.prepare("INSERT INTO booking_items (booking_id, tier_id, quantity, unit_price_pence) VALUES (?, ?, ?, ?)").run(bid, tier.id, qty, tier.price_pence);
        db.prepare("UPDATE ticket_tiers SET capacity_sold = capacity_sold + ? WHERE id = ?").run(qty, tier.id);
        for (let i = 0; i < qty; i++) db.prepare("INSERT INTO tickets (booking_id, tier_id, code) VALUES (?, ?, ?)").run(bid, tier.id, ticketCode(reference));
      }
    }
  }
  if (count("org_settings") === 0) {
    const stmt = db.prepare("INSERT INTO org_settings (key, value) VALUES (?, ?)");
    SETTINGS.forEach((s) => stmt.run(...s));
  }
  return { staff: count("staff_users"), venues: count("venues"), events: count("events"), tiers: count("ticket_tiers"), bookings: count("bookings"), tickets: count("tickets") };
}
if (require.main === module) { console.log("Seed complete:", JSON.stringify(seed())); }
module.exports = { seed };
