"use strict";
// Staff authentication and account routes.
const { getDb } = require("../db");
const { ok, fail, readBody } = require("../utils/respond");
const { hashPassword, verifyPassword, newToken } = require("../utils/tokens");
const { requireAuth } = require("../middleware/auth");
const { isEmail, required } = require("../middleware/validate");
const TTL_HOURS = Number(process.env.TOKEN_TTL_HOURS || 72);
function publicUser(u) { return { id: u.id, fullName: u.fullName || u.full_name, email: u.email, phone: u.phone, role: u.role }; }
function startSession(db, userId) {
  const token = newToken();
  db.prepare("INSERT INTO staff_sessions (token, user_id, expires_at) VALUES (?, ?, datetime('now', ?))").run(token, userId, "+" + TTL_HOURS + " hours");
  return token;
}
async function register(req, res) {
  const body = await readBody(req);
  const missing = required(body, ["fullName", "email", "password", "role"]);
  if (missing.length) return fail(res, 422, "VALIDATION", "Missing required fields: " + missing.join(", ") + ".");
  if (!isEmail(body.email)) return fail(res, 422, "VALIDATION", "Please enter a valid email address.");
  if (String(body.password).length < 8) return fail(res, 422, "VALIDATION", "Password must be at least 8 characters.");
  if (!["organiser", "box-office", "door"].includes(body.role)) return fail(res, 422, "VALIDATION", "Role must be organiser, box-office or door.");
  const db = getDb();
  if (db.prepare("SELECT id FROM staff_users WHERE email = ?").get(body.email.toLowerCase())) return fail(res, 409, "EMAIL_IN_USE", "A staff account with this email already exists.");
  const info = db.prepare("INSERT INTO staff_users (full_name, email, phone, role, password_hash) VALUES (?, ?, ?, ?, ?)").run(String(body.fullName).trim(), body.email.toLowerCase(), String(body.phone || ""), body.role, hashPassword(String(body.password)));
  const user = db.prepare("SELECT * FROM staff_users WHERE id = ?").get(info.lastInsertRowid);
  return ok(res, { token: startSession(db, user.id), user: publicUser(user) }, 201);
}
async function login(req, res) {
  const body = await readBody(req);
  const missing = required(body, ["email", "password"]);
  if (missing.length) return fail(res, 422, "VALIDATION", "Email and password are required.");
  const db = getDb();
  const user = db.prepare("SELECT * FROM staff_users WHERE email = ?").get(String(body.email).toLowerCase());
  if (!user || !verifyPassword(String(body.password), user.password_hash)) return fail(res, 401, "INVALID_CREDENTIALS", "Email or password is incorrect.");
  return ok(res, { token: startSession(db, user.id), user: publicUser(user) });
}
function me(req, res) { return ok(res, { user: req.user }); }
async function updateProfile(req, res) {
  const body = await readBody(req);
  const db = getDb();
  db.prepare("UPDATE staff_users SET full_name = ?, phone = ? WHERE id = ?").run(String(body.fullName || req.user.fullName), String(body.phone ?? req.user.phone), req.user.id);
  const user = db.prepare("SELECT * FROM staff_users WHERE id = ?").get(req.user.id);
  return ok(res, { user: publicUser(user) });
}
function logout(req, res) { getDb().prepare("DELETE FROM staff_sessions WHERE token = ?").run(req.token); return ok(res, { signedOut: true }); }
module.exports = [
  ["POST", "/api/v1/auth/register", register],
  ["POST", "/api/v1/auth/login", login],
  ["GET", "/api/v1/auth/me", requireAuth, me],
  ["PUT", "/api/v1/auth/profile", requireAuth, updateProfile],
  ["POST", "/api/v1/auth/logout", requireAuth, logout],
];
