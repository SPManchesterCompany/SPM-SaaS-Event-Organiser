"use strict";
// HTTP application: a tiny explicit router over node:http. Also serves the
// web dashboard (../../web) as static files so one command runs the whole
// product. Patterns support :id segments.
const fs = require("node:fs");
const path = require("node:path");
const { getDb } = require("./db");
const { seed } = require("./seed");
const { sendJson, ok, fail } = require("./utils/respond");
const { handleError } = require("./middleware/errors");
const routeModules = [
  require("./routes/auth"), require("./routes/dashboard"), require("./routes/categories"),
  require("./routes/events"), require("./routes/venues"), require("./routes/tiers"),
  require("./routes/bookings"), require("./routes/checkin"), require("./routes/attendees"),
  require("./routes/payouts"), require("./routes/reports"), require("./routes/settings"),
];
const routes = [];
for (const mod of routeModules) for (const entry of mod) if (Array.isArray(entry)) routes.push({ method: entry[0], pattern: entry[1], handlers: entry.slice(2) });
function match(pattern, pathname) {
  const p = pattern.split("/").filter(Boolean), a = pathname.split("/").filter(Boolean);
  if (p.length !== a.length) return null;
  const params = {};
  for (let i = 0; i < p.length; i++) { if (p[i].startsWith(":")) params[p[i].slice(1)] = decodeURIComponent(a[i]); else if (p[i] !== a[i]) return null; }
  return params;
}
async function runHandlers(handlers, req, res, params) {
  let index = 0;
  async function next() {
    const handler = handlers[index++];
    if (!handler) return;
    if (handler.length >= 4 || handler.name === "requireAuth" || handler.name === "roleGuard") { await handler(req, res, async () => { await next(); }); return; }
    await handler(req, res, params);
  }
  await next();
}
const WEB_DIR = path.join(__dirname, "..", "..", "web");
const MIME = { ".html": "text/html; charset=utf-8", ".css": "text/css; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".png": "image/png", ".svg": "image/svg+xml" };
function serveWeb(req, res, pathname) {
  const rel = pathname === "/" ? "index.html" : pathname.replace(/^\/+/, "");
  const file = path.join(WEB_DIR, rel);
  if (!file.startsWith(WEB_DIR) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) return false;
  const body = fs.readFileSync(file);
  res.writeHead(200, { "Content-Type": MIME[path.extname(file)] || "application/octet-stream", "Content-Length": body.length });
  res.end(body);
  return true;
}
function createApp() {
  getDb(); seed();
  return async function app(req, res) {
    try {
      const url = new URL(req.url, "http://localhost");
      req.query = Object.fromEntries(url.searchParams.entries());
      if (req.method === "OPTIONS") return sendJson(res, 204, {});
      if (url.pathname === "/health" || url.pathname === "/api/v1/health") {
        const n = getDb().prepare("SELECT COUNT(*) AS n FROM events").get().n;
        return ok(res, { service: "eventbook-organiser-api", status: "healthy", eventsLoaded: n, time: new Date().toISOString() });
      }
      if (req.method === "GET" && !url.pathname.startsWith("/api/")) { if (serveWeb(req, res, url.pathname)) return; }
      for (const route of routes) {
        if (route.method !== req.method) continue;
        const params = match(route.pattern, url.pathname);
        if (params) { await runHandlers(route.handlers, req, res, params); return; }
      }
      return fail(res, 404, "NOT_FOUND", "Route not found: " + req.method + " " + url.pathname);
    } catch (err) { return handleError(res, err); }
  };
}
module.exports = { createApp, routes };
