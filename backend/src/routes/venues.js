"use strict";
const { getDb } = require("../db");
const { ok, fail, readBody } = require("../utils/respond");
const { requireAuth, requireRole } = require("../middleware/auth");
const { idParam, required } = require("../middleware/validate");
function shape(db, v) {
  const evCount = db.prepare("SELECT COUNT(*) AS n FROM events WHERE venue_id = ?").get(v.id).n;
  return { id: v.id, name: v.name, area: v.area, address: v.address, postcode: v.postcode, capacity: v.capacity, description: v.description, accessInfo: v.access_info, active: !!v.active, eventCount: evCount };
}
function list(req, res) { const db = getDb(); return ok(res, { venues: db.prepare("SELECT * FROM venues ORDER BY name").all().map((v) => shape(db, v)) }); }
async function create(req, res) {
  const body = await readBody(req);
  const missing = required(body, ["name", "area", "address"]);
  if (missing.length) return fail(res, 422, "VALIDATION", "Missing required fields: " + missing.join(", ") + ".");
  const db = getDb();
  const info = db.prepare("INSERT INTO venues (name, area, address, postcode, capacity, description, access_info) VALUES (?, ?, ?, ?, ?, ?, ?)").run(String(body.name).trim(), String(body.area).trim(), String(body.address).trim(), String(body.postcode || ""), Math.max(0, Number(body.capacity) || 0), String(body.description || ""), String(body.accessInfo || ""));
  return ok(res, { venue: shape(db, db.prepare("SELECT * FROM venues WHERE id = ?").get(info.lastInsertRowid)) }, 201);
}
function detail(req, res, params) {
  const db = getDb(); const id = idParam(params.id);
  const row = id && db.prepare("SELECT * FROM venues WHERE id = ?").get(id);
  if (!row) return fail(res, 404, "NOT_FOUND", "Venue not found.");
  const events = db.prepare("SELECT id, title, event_date, start_time, status FROM events WHERE venue_id = ? ORDER BY event_date").all(id);
  return ok(res, { venue: shape(db, row), events: events.map((e) => ({ id: e.id, title: e.title, date: e.event_date, startTime: e.start_time, status: e.status })) });
}
async function update(req, res, params) {
  const db = getDb(); const id = idParam(params.id);
  const row = id && db.prepare("SELECT * FROM venues WHERE id = ?").get(id);
  if (!row) return fail(res, 404, "NOT_FOUND", "Venue not found.");
  const body = await readBody(req);
  db.prepare("UPDATE venues SET name = ?, area = ?, address = ?, postcode = ?, capacity = ?, description = ?, access_info = ? WHERE id = ?")
    .run(String(body.name ?? row.name), String(body.area ?? row.area), String(body.address ?? row.address), String(body.postcode ?? row.postcode), Number(body.capacity ?? row.capacity), String(body.description ?? row.description), String(body.accessInfo ?? row.access_info), id);
  return ok(res, { venue: shape(db, db.prepare("SELECT * FROM venues WHERE id = ?").get(id)) });
}
module.exports = [
  ["GET", "/api/v1/venues", requireAuth, list],
  ["POST", "/api/v1/venues", requireAuth, requireRole("organiser"), create],
  ["GET", "/api/v1/venues/:id", requireAuth, detail],
  ["PUT", "/api/v1/venues/:id", requireAuth, requireRole("organiser"), update],
];
