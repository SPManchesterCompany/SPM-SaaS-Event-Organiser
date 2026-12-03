"use strict";
// Password hashing (scrypt), opaque session tokens, EB- booking references,
// EBT- ticket codes and PO- payout references — node:crypto only.
const crypto = require("node:crypto");
function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString("hex");
  return salt + ":" + crypto.scryptSync(password, salt, 64).toString("hex");
}
function verifyPassword(password, stored) {
  const [salt, hash] = String(stored).split(":");
  if (!salt || !hash) return false;
  return crypto.timingSafeEqual(crypto.scryptSync(password, salt, 64), Buffer.from(hash, "hex"));
}
function newToken() { return crypto.randomBytes(32).toString("hex"); }
function bookingReference() { return "EB-" + crypto.randomBytes(3).toString("hex").toUpperCase(); }
function ticketCode(reference) { return "EBT-" + reference.slice(3) + "-" + crypto.randomBytes(2).toString("hex").toUpperCase(); }
function payoutReference() { return "PO-" + crypto.randomBytes(3).toString("hex").toUpperCase(); }
module.exports = { hashPassword, verifyPassword, newToken, bookingReference, ticketCode, payoutReference };
