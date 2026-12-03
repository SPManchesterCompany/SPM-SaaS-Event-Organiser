"use strict";
// EventBook — Event Organiser SaaS — server entry point.
// Zero-dependency: node:http for transport, node:sqlite for storage.
// Start: node src/server.js   (PORT env var, default 4100)
const http = require("node:http");
const { createApp } = require("./app");
const PORT = Number(process.env.PORT || 4100);
const HOST = process.env.HOST || "0.0.0.0";
const server = http.createServer(createApp());
server.listen(PORT, HOST, () => {
  console.log("EventBook Organiser API listening on http://" + HOST + ":" + PORT);
  console.log("Dashboard: http://localhost:" + PORT + "/  ·  Health check: GET /health");
});
process.on("SIGTERM", () => server.close(() => process.exit(0)));
process.on("SIGINT", () => server.close(() => process.exit(0)));
