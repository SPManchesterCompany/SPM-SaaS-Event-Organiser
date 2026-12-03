"use strict";
const { getDb } = require("../db");
const { ok } = require("../utils/respond");
const { requireAuth } = require("../middleware/auth");
function list(req, res) {
  const db = getDb();
  return ok(res, { categories: db.prepare("SELECT * FROM categories ORDER BY sort_order, id").all().map((c) => ({ id: c.id, name: c.name, slug: c.slug })) });
}
module.exports = [["GET", "/api/v1/categories", requireAuth, list]];
