"use strict";
// Ticket tier management for an event. Capacity can never be set below the
// number already sold.
const { getDb } = require("../db");
const { ok, fail, readBody } = require("../utils/respond");
const { requireAuth, requireRole } = require("../middleware/auth");
const { idParam, required } = require("../middleware/validate");
const { tierShape } = require("../utils/shapes");
function listForEvent(req, res, params) {
  const db = getDb(); const id = idParam(params.id);
  if (!db.prepare("SELECT id FROM events WHERE id = ?").get(id || 0)) return fail(res, 404, "NOT_FOUND", "Event not found.");
  return ok(res, { tiers: db.prepare("SELECT * FROM ticket_tiers WHERE event_id = ? ORDER BY sort_order, id").all(id).map(tierShape) });
}
async function create(req, res, params) {
  const db = getDb(); const id = idParam(params.id);
  if (!db.prepare("SELECT id FROM events WHERE id = ?").get(id || 0)) return fail(res, 404, "NOT_FOUND", "Event not found.");
  const body = await readBody(req);
  const missing = required(body, ["name", "pricePence", "capacityTotal"]);
  if (missing.length) return fail(res, 422, "VALIDATION", "Missing required fields: " + missing.join(", ") + ".");
  const info = db.prepare("INSERT INTO ticket_tiers (event_id, name, description, price_pence, capacity_total) VALUES (?, ?, ?, ?, ?)").run(id, String(body.name).trim(), String(body.description || ""), Math.max(0, Math.round(Number(body.pricePence))), Math.max(1, Math.round(Number(body.capacityTotal))));
  return ok(res, { tier: tierShape(db.prepare("SELECT * FROM ticket_tiers WHERE id = ?").get(info.lastInsertRowid)) }, 201);
}
async function update(req, res, params) {
  const db = getDb(); const id = idParam(params.id);
  const row = id && db.prepare("SELECT * FROM ticket_tiers WHERE id = ?").get(id);
  if (!row) return fail(res, 404, "NOT_FOUND", "Tier not found.");
  const body = await readBody(req);
  const newCap = body.capacityTotal === undefined ? row.capacity_total : Math.round(Number(body.capacityTotal));
  if (newCap < row.capacity_sold) return fail(res, 409, "CAPACITY_BELOW_SOLD", "Capacity cannot be set below the " + row.capacity_sold + " tickets already sold.");
  db.prepare("UPDATE ticket_tiers SET name = ?, description = ?, price_pence = ?, capacity_total = ? WHERE id = ?").run(String(body.name ?? row.name), String(body.description ?? row.description), body.pricePence === undefined ? row.price_pence : Math.max(0, Math.round(Number(body.pricePence))), newCap, id);
  return ok(res, { tier: tierShape(db.prepare("SELECT * FROM ticket_tiers WHERE id = ?").get(id)) });
}
function remove(req, res, params) {
  const db = getDb(); const id = idParam(params.id);
  const row = id && db.prepare("SELECT * FROM ticket_tiers WHERE id = ?").get(id);
  if (!row) return fail(res, 404, "NOT_FOUND", "Tier not found.");
  if (row.capacity_sold > 0) return fail(res, 409, "TIER_HAS_SALES", "This tier has sales and cannot be removed. Reduce its remaining capacity to zero instead.");
  db.prepare("DELETE FROM ticket_tiers WHERE id = ?").run(id);
  return ok(res, { removed: true });
}
module.exports = [
  ["GET", "/api/v1/events/:id/tiers", requireAuth, listForEvent],
  ["POST", "/api/v1/events/:id/tiers", requireAuth, requireRole("organiser"), create],
  ["PUT", "/api/v1/tiers/:id", requireAuth, requireRole("organiser"), update],
  ["DELETE", "/api/v1/tiers/:id", requireAuth, requireRole("organiser"), remove],
];
