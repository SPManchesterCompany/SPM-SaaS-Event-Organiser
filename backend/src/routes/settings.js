"use strict";
const { getDb } = require("../db");
const { ok, readBody } = require("../utils/respond");
const { requireAuth, requireRole } = require("../middleware/auth");
function getAll(req, res) {
  const db = getDb();
  const settings = {};
  db.prepare("SELECT key, value FROM org_settings ORDER BY key").all().forEach((r) => { settings[r.key] = r.value; });
  return ok(res, { settings });
}
async function update(req, res) {
  const body = await readBody(req);
  const db = getDb();
  const stmt = db.prepare("INSERT INTO org_settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value");
  const allowed = ["organisation_name", "organisation_email", "organisation_phone", "payout_bank_name", "payout_sort_code", "payout_account_last4", "platform_fee_percent", "checkin_opens_minutes", "refund_policy"];
  for (const k of allowed) if (body[k] !== undefined) stmt.run(k, String(body[k]));
  return getAll(req, res);
}
module.exports = [
  ["GET", "/api/v1/settings", requireAuth, getAll],
  ["PUT", "/api/v1/settings", requireAuth, requireRole("organiser"), update],
];
