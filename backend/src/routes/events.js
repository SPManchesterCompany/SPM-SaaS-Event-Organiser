"use strict";
// Event management (organiser writes; all staff read).
const { getDb } = require("../db");
const { ok, fail, readBody } = require("../utils/respond");
const { requireAuth, requireRole } = require("../middleware/auth");
const { idParam, isDate, isTime, required } = require("../middleware/validate");
const { eventShape } = require("../utils/shapes");
function list(req, res) {
  const db = getDb();
  let rows = db.prepare("SELECT * FROM events ORDER BY event_date ASC, id ASC").all();
  if (req.query.status) rows = rows.filter((r) => r.status === req.query.status);
  if (req.query.search) { const q = req.query.search.toLowerCase(); rows = rows.filter((r) => r.title.toLowerCase().includes(q)); }
  return ok(res, { events: rows.map((r) => eventShape(db, r)) });
}
async function create(req, res) {
  const body = await readBody(req);
  const missing = required(body, ["title", "categoryId", "venueId", "eventDate", "startTime"]);
  if (missing.length) return fail(res, 422, "VALIDATION", "Missing required fields: " + missing.join(", ") + ".");
  if (!isDate(body.eventDate)) return fail(res, 422, "VALIDATION", "eventDate must be YYYY-MM-DD.");
  if (!isTime(body.startTime)) return fail(res, 422, "VALIDATION", "startTime must be HH:MM.");
  const db = getDb();
  if (!db.prepare("SELECT id FROM categories WHERE id = ?").get(Number(body.categoryId))) return fail(res, 422, "VALIDATION", "Unknown category.");
  if (!db.prepare("SELECT id FROM venues WHERE id = ?").get(Number(body.venueId))) return fail(res, 422, "VALIDATION", "Unknown venue.");
  const info = db.prepare("INSERT INTO events (title, category_id, venue_id, description, event_date, start_time, doors_time, end_time, age_guidance, featured, status, created_by) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)")
    .run(String(body.title).trim(), Number(body.categoryId), Number(body.venueId), String(body.description || ""), body.eventDate, body.startTime, String(body.doorsTime || body.startTime), String(body.endTime || ""), String(body.ageGuidance || "All ages"), body.featured ? 1 : 0, ["published", "draft"].includes(body.status) ? body.status : "published", req.user.id);
  const eid = info.lastInsertRowid;
  if (Array.isArray(body.tiers)) {
    const stmt = db.prepare("INSERT INTO ticket_tiers (event_id, name, description, price_pence, capacity_total, sort_order) VALUES (?, ?, ?, ?, ?, ?)");
    body.tiers.forEach((t, i) => stmt.run(eid, String(t.name || "General Admission"), String(t.description || ""), Math.max(0, Math.round(Number(t.pricePence) || 0)), Math.max(1, Math.round(Number(t.capacityTotal) || 1)), i + 1));
  }
  if (Array.isArray(body.lineup)) {
    const stmt = db.prepare("INSERT INTO event_lineup (event_id, act_name, stage, set_time, note, sort_order) VALUES (?, ?, ?, ?, ?, ?)");
    body.lineup.forEach((l, i) => stmt.run(eid, String(l.actName || ""), String(l.stage || "Main Stage"), String(l.setTime || ""), String(l.note || ""), i + 1));
  }
  return ok(res, { event: eventShape(db, db.prepare("SELECT * FROM events WHERE id = ?").get(eid)) }, 201);
}
function detail(req, res, params) {
  const db = getDb(); const id = idParam(params.id);
  const row = id && db.prepare("SELECT * FROM events WHERE id = ?").get(id);
  if (!row) return fail(res, 404, "NOT_FOUND", "Event not found.");
  return ok(res, { event: eventShape(db, row) });
}
async function update(req, res, params) {
  const db = getDb(); const id = idParam(params.id);
  const row = id && db.prepare("SELECT * FROM events WHERE id = ?").get(id);
  if (!row) return fail(res, 404, "NOT_FOUND", "Event not found.");
  const body = await readBody(req);
  if (body.eventDate !== undefined && !isDate(body.eventDate)) return fail(res, 422, "VALIDATION", "eventDate must be YYYY-MM-DD.");
  if (body.status !== undefined && !["published", "draft", "cancelled"].includes(body.status)) return fail(res, 422, "VALIDATION", "Invalid status.");
  db.prepare("UPDATE events SET title = ?, description = ?, event_date = ?, start_time = ?, doors_time = ?, end_time = ?, age_guidance = ?, featured = ?, status = ?, venue_id = ?, category_id = ? WHERE id = ?")
    .run(String(body.title ?? row.title), String(body.description ?? row.description), body.eventDate ?? row.event_date, body.startTime ?? row.start_time, body.doorsTime ?? row.doors_time, body.endTime ?? row.end_time, body.ageGuidance ?? row.age_guidance, body.featured === undefined ? row.featured : body.featured ? 1 : 0, body.status ?? row.status, Number(body.venueId ?? row.venue_id), Number(body.categoryId ?? row.category_id), id);
  return ok(res, { event: eventShape(db, db.prepare("SELECT * FROM events WHERE id = ?").get(id)) });
}
async function setStatus(req, res, params) {
  const db = getDb(); const id = idParam(params.id);
  const row = id && db.prepare("SELECT * FROM events WHERE id = ?").get(id);
  if (!row) return fail(res, 404, "NOT_FOUND", "Event not found.");
  const body = await readBody(req);
  if (!["published", "draft", "cancelled"].includes(body.status)) return fail(res, 422, "VALIDATION", "Status must be published, draft or cancelled.");
  db.prepare("UPDATE events SET status = ? WHERE id = ?").run(body.status, id);
  return ok(res, { event: eventShape(db, db.prepare("SELECT * FROM events WHERE id = ?").get(id)) });
}
module.exports = [
  ["GET", "/api/v1/events", requireAuth, list],
  ["POST", "/api/v1/events", requireAuth, requireRole("organiser"), create],
  ["GET", "/api/v1/events/:id", requireAuth, detail],
  ["PUT", "/api/v1/events/:id", requireAuth, requireRole("organiser"), update],
  ["PATCH", "/api/v1/events/:id/status", requireAuth, requireRole("organiser"), setStatus],
];
