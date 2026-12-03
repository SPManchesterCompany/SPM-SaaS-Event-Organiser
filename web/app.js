"use strict";
// EventBook — Event Organiser SaaS — dashboard SPA.
// Hash-routed single page app. Every view loads its data live from the
// REST API (backend/src) with the signed-in staff token. Views:
// signin · dashboard · events · event-detail · new-event · venues ·
// tiers · bookings · booking-detail · checkin · attendees · payouts ·
// reports · settings.
const API = "/api/v1";
let token = localStorage.getItem("eb_org_token") || "";
let me = null;
const app = document.getElementById("app");
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
async function api(method, path, body) {
  const r = await fetch(API + path, { method, headers: { "Content-Type": "application/json", ...(token ? { Authorization: "Bearer " + token } : {}) }, body: body ? JSON.stringify(body) : undefined });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error((j.error && j.error.message) || "Request failed (" + r.status + ")");
  return j.data;
}
const nav = [
  ["dashboard", "▦ Dashboard"], ["events", "🎟 Events"], ["new-event", "＋ New Event"], ["venues", "⌂ Venues"],
  ["bookings", "🧾 Bookings"], ["checkin", "✓ Check-in Desk"], ["attendees", "👥 Attendees"],
  ["payouts", "£ Payouts"], ["reports", "📊 Reports"], ["settings", "⚙ Settings"],
];
function shell(active, title, sub, bodyHtml) {
  app.innerHTML = `<div class="layout"><aside class="sidebar">
    <div class="brand">Event<span>Book</span></div><div class="brand-sub">Organiser SaaS · Manchester Nights Collective</div>
    <nav class="nav">${nav.map(([k, l]) => `<a href="#/${k}" class="${active === k ? "active" : ""}">${l}</a>`).join("")}</nav>
    <div class="side-foot">${esc(me ? me.fullName : "")}<br>${esc(me ? me.email : "")} · ${esc(me ? me.role : "")}<br><a href="#" id="signout" style="color:#fff;text-decoration:underline">Sign out</a></div>
    </aside><main class="main"><h1>${esc(title)}</h1><p class="sub">${esc(sub)}</p>${bodyHtml}</main></div>`;
  document.getElementById("signout").onclick = async (e) => { e.preventDefault(); try { await api("POST", "/auth/logout"); } catch {} token = ""; localStorage.removeItem("eb_org_token"); location.hash = "#/signin"; render(); };
}
function errBox(e) { return `<div class="error">${esc(e.message)}</div>`; }

/* ---------------- Sign in ---------------- */
function viewSignin(msg) {
  app.innerHTML = `<div class="signin-wrap"><div class="signin-card">
    <div class="brand" style="color:var(--violet-d);font-size:28px">Event<span style="color:var(--fuchsia)">Book</span></div>
    <p style="color:var(--muted)">Organiser sign in — run events, tiers, bookings, door check-in and payouts for Manchester Nights Collective.</p>
    <form id="f"><label>Email address</label><input id="email" type="email" value="nia.patel@eventbook.co.uk" required>
    <label>Password</label><input id="pw" type="password" value="Events2026!" required>
    <div style="height:16px"></div><button class="btn" style="width:100%">Sign in</button></form>
    ${msg ? errBox(new Error(msg)) : ""}
    <p style="font-size:12.5px;color:var(--muted)">Staff accounts — Organiser: nia.patel@eventbook.co.uk / Events2026! · Box office: tom.reilly@eventbook.co.uk / Tickets2026! · Door: jade.okafor@eventbook.co.uk / Door2026!</p>
    </div></div>`;
  document.getElementById("f").onsubmit = async (e) => {
    e.preventDefault();
    try {
      const d = await api("POST", "/auth/login", { email: document.getElementById("email").value, password: document.getElementById("pw").value });
      token = d.token; me = d.user; localStorage.setItem("eb_org_token", token); location.hash = "#/dashboard"; render();
    } catch (err) { viewSignin(err.message); }
  };
}

/* ---------------- Dashboard ---------------- */
async function viewDashboard() {
  const d = await api("GET", "/dashboard");
  const s = d.stats;
  shell("dashboard", "Dashboard", "The whole programme at a glance — sales, doors and money owed.", `
    <div class="grid">
      <div class="stat"><div class="n">${s.ticketsSold}</div><div class="l">Tickets sold</div></div>
      <div class="stat"><div class="n">${esc(s.grossRevenueGbp)}</div><div class="l">Gross revenue (confirmed)</div></div>
      <div class="stat"><div class="n">${s.eventsPublished}</div><div class="l">Published events</div></div>
      <div class="stat"><div class="n">${s.ticketsCheckedIn}</div><div class="l">Checked in at the door</div></div>
      <div class="stat"><div class="n">${s.confirmedBookings}</div><div class="l">Confirmed bookings</div></div>
      <div class="stat"><div class="n">${esc(s.pendingPayoutGbp)}</div><div class="l">Payouts pending</div></div>
    </div>
    <div style="height:20px"></div><h2>Upcoming events</h2>
    <table><tr><th>Event</th><th>Date</th><th>Sold</th><th>Revenue</th></tr>
    ${d.upcoming.map((e) => `<tr class="clickable" onclick="location.hash='#/event/${e.id}'"><td><b>${esc(e.title)}</b></td><td>${esc(e.date)} · ${esc(e.startTime)}</td><td>${e.ticketsSold} / ${e.capacityTotal}</td><td>${esc(e.revenueGbp)}</td></tr>`).join("")}</table>
    <div style="height:20px"></div><h2>Latest bookings</h2>
    <table><tr><th>Reference</th><th>Attendee</th><th>Event</th><th>Total</th></tr>
    ${d.recentBookings.map((b) => `<tr><td>${esc(b.reference)}</td><td>${esc(b.attendeeName)}</td><td>${esc(b.eventTitle)}</td><td>${esc(b.totalGbp)}</td></tr>`).join("")}</table>`);
}

/* ---------------- Events ---------------- */
async function viewEvents() {
  const d = await api("GET", "/events");
  shell("events", "Events", "Every event on the programme, with live sales and door progress.", `
    <table><tr><th>Event</th><th>Venue</th><th>Date</th><th>Status</th><th>Sold</th><th>Checked in</th><th>Revenue</th></tr>
    ${d.events.map((e) => `<tr class="clickable" onclick="location.hash='#/event/${e.id}'"><td><b>${esc(e.title)}</b><br><small>${esc(e.category)}</small></td><td>${esc(e.venue.name)}</td><td>${esc(e.date)}</td><td><span class="pill ${e.status === "published" ? "ok" : "warn"}">${esc(e.status)}</span></td><td>${e.ticketsSold} / ${e.capacityTotal}<div class="bar"><i style="width:${e.capacityTotal ? Math.round(100 * e.ticketsSold / e.capacityTotal) : 0}%"></i></div></td><td>${e.checkedIn}</td><td>${esc(e.revenueGbp)}</td></tr>`).join("")}</table>`);
}
async function viewEventDetail(id) {
  const d = await api("GET", "/events/" + id);
  const e = d.event;
  shell("events", e.title, `${e.category} · ${e.venue.name}, ${e.venue.area} · ${e.date} · Doors ${e.doorsTime} · ${e.ageGuidance}`, `
    <div class="card"><b>About</b><p>${esc(e.description)}</p>
    <p><span class="pill">${esc(e.status)}</span> <span class="pill">Sold ${e.ticketsSold} / ${e.capacityTotal}</span> <span class="pill">Revenue ${esc(e.revenueGbp)}</span> <span class="pill">Checked in ${e.checkedIn}</span></p>
    <button class="btn small" onclick="location.hash='#/tiers/${e.id}'">Manage ticket tiers</button>
    <button class="btn small ghost" onclick="location.hash='#/attendees/${e.id}'">Attendee list</button>
    <button class="btn small ghost" onclick="location.hash='#/checkin'">Open check-in desk</button></div>
    <div class="card"><b>Line-up</b>${e.lineup.map((l) => `<p>${esc(l.setTime)} — <b>${esc(l.actName)}</b> · ${esc(l.stage)} ${esc(l.note)}</p>`).join("") || "<p>No line-up yet.</p>"}</div>
    <div class="card"><b>Ticket tiers</b><table><tr><th>Tier</th><th>Price</th><th>Sold</th><th>Remaining</th></tr>
    ${e.tiers.map((t) => `<tr><td>${esc(t.name)}</td><td>${esc(t.priceGbp)}</td><td>${t.capacitySold} / ${t.capacityTotal}</td><td>${t.soldOut ? '<span class="pill bad">Sold out</span>' : t.remaining}</td></tr>`).join("")}</table></div>`);
}
async function viewNewEvent() {
  const [cats, vens] = await Promise.all([api("GET", "/categories"), api("GET", "/venues")]);
  shell("new-event", "New Event", "Create an event with its first ticket tiers. It goes on sale exactly as the EventBook Tickets app sells it.", `
    <div class="card"><form id="f">
    <label>Title</label><input id="title" required placeholder="e.g. Northern Soul All-Nighter">
    <div class="cols"><div><label>Category</label><select id="cat">${cats.categories.map((c) => `<option value="${c.id}">${esc(c.name)}</option>`).join("")}</select></div>
    <div><label>Venue</label><select id="ven">${vens.venues.map((v) => `<option value="${v.id}">${esc(v.name)}</option>`).join("")}</select></div></div>
    <div class="cols"><div><label>Date</label><input id="date" type="date" required></div><div><label>Start time</label><input id="start" type="time" value="19:30" required></div></div>
    <label>Description</label><textarea id="desc" rows="3"></textarea>
    <label>First tier — name</label><input id="tname" value="General Admission">
    <div class="cols"><div><label>Price (pence)</label><input id="tprice" type="number" value="1500" min="0"></div><div><label>Capacity</label><input id="tcap" type="number" value="100" min="1"></div></div>
    <div style="height:16px"></div><button class="btn">Create event</button><span id="out"></span></form></div>`);
  document.getElementById("f").onsubmit = async (ev) => {
    ev.preventDefault();
    try {
      const d = await api("POST", "/events", { title: document.getElementById("title").value, categoryId: Number(document.getElementById("cat").value), venueId: Number(document.getElementById("ven").value), eventDate: document.getElementById("date").value, startTime: document.getElementById("start").value, description: document.getElementById("desc").value, tiers: [{ name: document.getElementById("tname").value, pricePence: Number(document.getElementById("tprice").value), capacityTotal: Number(document.getElementById("tcap").value) }] });
      location.hash = "#/event/" + d.event.id;
    } catch (err) { document.getElementById("out").innerHTML = errBox(err); }
  };
}

/* ---------------- Venues ---------------- */
async function viewVenues() {
  const d = await api("GET", "/venues");
  shell("venues", "Venues", "The rooms the programme plays in — capacities and access information kept current for every listing.", `
    <div class="grid">${d.venues.map((v) => `<div class="stat"><div style="font-size:18px;font-weight:800">${esc(v.name)}</div><div class="l">${esc(v.area)} · Capacity ${v.capacity} · ${v.eventCount} events</div><p style="font-size:13.5px">${esc(v.description)}</p><p style="font-size:12.5px;color:var(--muted)">${esc(v.accessInfo)}</p></div>`).join("")}</div>
    <div class="card"><b>Add a venue</b><form id="f"><div class="cols"><div><label>Name</label><input id="n" required></div><div><label>Area</label><input id="a" required></div></div>
    <label>Address</label><input id="ad" required><label>Capacity</label><input id="cap" type="number" value="200">
    <div style="height:14px"></div><button class="btn small">Add venue</button><span id="out"></span></form></div>`);
  document.getElementById("f").onsubmit = async (e) => { e.preventDefault(); try { await api("POST", "/venues", { name: document.getElementById("n").value, area: document.getElementById("a").value, address: document.getElementById("ad").value, capacity: Number(document.getElementById("cap").value) }); render(); } catch (err) { document.getElementById("out").innerHTML = errBox(err); } };
}

/* ---------------- Ticket tiers ---------------- */
async function viewTiers(eventId) {
  const [ev, tiers] = await Promise.all([api("GET", "/events/" + eventId), api("GET", "/events/" + eventId + "/tiers")]);
  shell("events", "Ticket Tiers — " + ev.event.title, "Prices and capacities. Capacity can never drop below tickets already sold; overselling is impossible.", `
    <table><tr><th>Tier</th><th>Price</th><th>Capacity</th><th>Sold</th><th>Remaining</th><th></th></tr>
    ${tiers.tiers.map((t) => `<tr><td><b>${esc(t.name)}</b><br><small>${esc(t.description)}</small></td><td>${esc(t.priceGbp)}</td><td>${t.capacityTotal}</td><td>${t.capacitySold}</td><td>${t.soldOut ? '<span class="pill bad">Sold out</span>' : t.remaining}</td><td><button class="btn small ghost" onclick="window.__cap(${t.id},${t.capacityTotal})">Set capacity</button></td></tr>`).join("")}</table>
    <div class="card"><b>Add a tier</b><form id="f"><div class="cols"><div><label>Name</label><input id="n" required></div><div><label>Description</label><input id="ds"></div></div>
    <div class="cols"><div><label>Price (pence)</label><input id="p" type="number" value="1200" min="0"></div><div><label>Capacity</label><input id="c" type="number" value="50" min="1"></div></div>
    <div style="height:14px"></div><button class="btn small">Add tier</button><span id="out"></span></form></div>`);
  window.__cap = async (id, cur) => { const v = prompt("New capacity (at least the sold count):", cur); if (v === null) return; try { await api("PUT", "/tiers/" + id, { capacityTotal: Number(v) }); render(); } catch (e) { alert(e.message); } };
  document.getElementById("f").onsubmit = async (e) => { e.preventDefault(); try { await api("POST", "/events/" + eventId + "/tiers", { name: document.getElementById("n").value, description: document.getElementById("ds").value, pricePence: Number(document.getElementById("p").value), capacityTotal: Number(document.getElementById("c").value) }); render(); } catch (err) { document.getElementById("out").innerHTML = errBox(err); } };
}

/* ---------------- Bookings ---------------- */
async function viewBookings() {
  const d = await api("GET", "/bookings");
  shell("bookings", "Bookings", "Every order across the programme — box office and online — with its EB- reference and door codes.", `
    <table><tr><th>Reference</th><th>Attendee</th><th>Event</th><th>Tickets</th><th>Total</th><th>Status</th></tr>
    ${d.bookings.map((b) => `<tr class="clickable" onclick="location.hash='#/booking/${b.id}'"><td><b>${esc(b.reference)}</b></td><td>${esc(b.attendeeName)}<br><small>${esc(b.attendeeEmail)}</small></td><td>${esc(b.event.title)}</td><td>${b.ticketCount}</td><td>${esc(b.totalGbp)}</td><td><span class="pill ${b.status === "confirmed" ? "ok" : "bad"}">${esc(b.status)}</span></td></tr>`).join("")}</table>`);
}
async function viewBookingDetail(id) {
  const d = await api("GET", "/bookings/" + id);
  const b = d.booking;
  shell("bookings", "Booking " + b.reference, `${b.event.title} · ${b.event.date} · ${b.channel} · ${b.status}`, `
    <div class="card"><p><b>Attendee:</b> ${esc(b.attendeeName)} (${esc(b.attendeeEmail)})</p>
    <table><tr><th>Tier</th><th>Qty</th><th>Unit</th><th>Line total</th></tr>
    ${b.items.map((i) => `<tr><td>${esc(i.tierName)}</td><td>${i.quantity}</td><td>${esc(i.unitPriceGbp)}</td><td>${esc(i.lineTotalGbp)}</td></tr>`).join("")}
    <tr><td colspan="3"><b>Total</b></td><td><b>${esc(b.totalGbp)}</b></td></tr></table>
    ${b.status === "confirmed" ? `<div style="height:14px"></div><button class="btn danger" id="cx">Cancel booking &amp; release capacity</button>` : ""}<span id="out"></span></div>
    <div class="card"><b>Ticket codes (one per ticket)</b>${b.tickets.map((t) => `<p><span class="pill ${t.status === "checked_in" ? "ok" : t.status === "void" ? "bad" : ""}">${esc(t.status)}</span> <code>${esc(t.code)}</code> · ${esc(t.tierName)}</p>`).join("")}</div>`);
  const cx = document.getElementById("cx");
  if (cx) cx.onclick = async () => { try { await api("PATCH", "/bookings/" + id + "/cancel"); render(); } catch (e) { document.getElementById("out").innerHTML = errBox(e); } };
}

/* ---------------- Check-in desk ---------------- */
async function viewCheckin() {
  const evs = await api("GET", "/events");
  const first = evs.events[0];
  const stats = first ? await api("GET", "/events/" + first.id + "/checkin-stats") : null;
  shell("checkin", "Check-in Desk", "Type or scan a ticket code. Each code admits exactly once — a second scan shows when it was first admitted.", `
    <div class="card"><form id="f"><label>Ticket code</label><input id="code" placeholder="EBT-…" style="font-size:18px;letter-spacing:1px" required>
    <div style="height:14px"></div><button class="btn fuchsia">Check in ticket</button> <button class="btn ghost" id="lk" type="button">Look up only</button></form><div id="out"></div></div>
    ${stats ? `<div class="grid"><div class="stat"><div class="n">${stats.checkedIn} / ${stats.ticketsIssued}</div><div class="l">Admitted — ${esc(stats.eventTitle)}</div></div><div class="stat"><div class="n">${stats.awaiting}</div><div class="l">Still to arrive</div></div></div>
    <div class="card"><b>Recently admitted</b>${stats.recent.map((r) => `<p><code>${esc(r.code)}</code> · ${esc(r.attendeeName)} · ${esc(r.tierName)} · ${esc(r.checkedInAt)}</p>`).join("") || "<p>Nobody admitted yet.</p>"}</div>` : ""}`);
  const run = async (admit) => {
    const code = document.getElementById("code").value;
    const out = document.getElementById("out");
    try {
      if (admit) { const d = await api("POST", "/checkin", { code }); out.innerHTML = `<div class="success">✓ Admitted — ${esc(d.checkedIn.attendeeName)} · ${esc(d.checkedIn.tierName)} · ${esc(d.checkedIn.eventTitle)} at ${esc(d.checkedIn.checkedInAt)}</div><div class="qr">${esc(code)}</div>`; }
      else { const d = await api("GET", "/checkin/lookup?code=" + encodeURIComponent(code)); out.innerHTML = `<div class="success">${esc(d.ticket.attendeeName)} · ${esc(d.ticket.eventTitle)} · ${esc(d.ticket.tierName)} · Status: ${esc(d.ticket.status)}</div>`; }
    } catch (e) { out.innerHTML = errBox(e); }
  };
  document.getElementById("f").onsubmit = (e) => { e.preventDefault(); run(true); };
  document.getElementById("lk").onclick = () => run(false);
}

/* ---------------- Attendees ---------------- */
async function viewAttendees(eventId) {
  const evs = await api("GET", "/events");
  const id = eventId || (evs.events[0] && evs.events[0].id);
  const d = await api("GET", "/attendees?eventId=" + id);
  const ev = evs.events.find((e) => e.id === Number(id));
  shell("attendees", "Attendees" + (ev ? " — " + ev.title : ""), "One row per confirmed booking, with live door progress.", `
    <p>${evs.events.map((e) => `<a href="#/attendees/${e.id}"><span class="pill">${esc(e.title)}</span></a> `).join("")}</p>
    <div class="grid"><div class="stat"><div class="n">${d.totalAttendees}</div><div class="l">Bookings</div></div><div class="stat"><div class="n">${d.totalTickets}</div><div class="l">Tickets</div></div><div class="stat"><div class="n">${d.totalCheckedIn}</div><div class="l">Checked in</div></div></div>
    <div style="height:16px"></div><table><tr><th>Reference</th><th>Attendee</th><th>Tickets</th><th>Door</th></tr>
    ${d.attendees.map((a) => `<tr><td>${esc(a.reference)}</td><td><b>${esc(a.attendeeName)}</b><br><small>${esc(a.tiers)}</small></td><td>${a.ticketCount}</td><td>${a.checkedIn} in ${a.allIn ? '<span class="pill ok">All in</span>' : ""}</td></tr>`).join("")}</table>`);
}

/* ---------------- Payouts ---------------- */
async function viewPayouts() {
  const [d, evs] = await Promise.all([api("GET", "/payouts"), api("GET", "/events")]);
  shell("payouts", "Payouts", "Payout rule: the full confirmed booking revenue for the event. Platform fee is £0.00 — nothing is deducted, nothing is hidden.", `
    <div class="card"><b>Generate a payout</b><form id="f"><label>Event</label><select id="ev">${evs.events.map((e) => `<option value="${e.id}">${esc(e.title)} — revenue ${esc(e.revenueGbp)}</option>`).join("")}</select>
    <div style="height:14px"></div><button class="btn small">Generate payout</button><span id="out"></span></form></div>
    <table><tr><th>Reference</th><th>Event</th><th>Gross</th><th>Fee</th><th>Payout</th><th>Status</th><th></th></tr>
    ${d.payouts.map((p) => `<tr><td><b>${esc(p.reference)}</b></td><td>${esc(p.eventTitle)}</td><td>${esc(p.grossGbp)}</td><td>${esc(p.feeGbp)}</td><td><b>${esc(p.amountGbp)}</b></td><td><span class="pill ${p.status === "paid" ? "ok" : "warn"}">${esc(p.status)}</span></td><td>${p.status === "pending" ? `<button class="btn small ghost" onclick="window.__pay(${p.id})">Mark paid</button>` : esc(p.paidAt || "")}</td></tr>`).join("")}</table>`);
  window.__pay = async (id) => { await api("PATCH", "/payouts/" + id + "/pay"); render(); };
  document.getElementById("f").onsubmit = async (e) => { e.preventDefault(); try { await api("POST", "/payouts", { eventId: Number(document.getElementById("ev").value) }); render(); } catch (err) { document.getElementById("out").innerHTML = errBox(err); } };
}

/* ---------------- Reports ---------------- */
async function viewReports() {
  const d = await api("GET", "/reports/summary");
  shell("reports", "Reports", "Sales across the programme, straight from the live booking ledger.", `
    <div class="grid"><div class="stat"><div class="n">${esc(d.grossRevenueGbp)}</div><div class="l">Gross revenue</div></div>
    <div class="stat"><div class="n">${d.ticketsSold}</div><div class="l">Tickets sold</div></div>
    <div class="stat"><div class="n">${d.confirmedBookings}</div><div class="l">Confirmed bookings</div></div>
    <div class="stat"><div class="n">${d.ticketsCheckedIn}</div><div class="l">Checked in</div></div></div>
    <div style="height:18px"></div><h2>By event</h2>
    <table><tr><th>Event</th><th>Sold</th><th>Revenue</th><th>Checked in</th></tr>
    ${d.byEvent.map((e) => `<tr><td>${esc(e.title)}</td><td>${e.ticketsSold} / ${e.capacityTotal}</td><td>${esc(e.revenueGbp)}</td><td>${e.checkedIn}</td></tr>`).join("")}</table>
    <div style="height:18px"></div><h2>By channel</h2>
    <table><tr><th>Channel</th><th>Bookings</th><th>Revenue</th></tr>
    ${d.byChannel.map((c) => `<tr><td>${esc(c.channel)}</td><td>${c.bookings}</td><td>${esc(c.revenueGbp)}</td></tr>`).join("")}</table>`);
}

/* ---------------- Settings ---------------- */
async function viewSettings() {
  const d = await api("GET", "/settings");
  const s = d.settings;
  const field = (k, l) => `<label>${l}</label><input id="s_${k}" value="${esc(s[k] || "")}">`;
  shell("settings", "Settings", "Organisation, payout destination and door policy for Manchester Nights Collective.", `
    <div class="card"><form id="f">${field("organisation_name", "Organisation name")}${field("organisation_email", "Contact email")}${field("organisation_phone", "Contact phone")}
    ${field("payout_bank_name", "Payout account name")}${field("payout_sort_code", "Sort code")}${field("payout_account_last4", "Account last 4 digits")}
    ${field("platform_fee_percent", "Platform fee (%)")}${field("checkin_opens_minutes", "Check-in opens (minutes before doors)")}${field("refund_policy", "Refund policy")}
    <div style="height:16px"></div><button class="btn">Save settings</button><span id="out"></span></form></div>
    <div class="card"><b>Signed in as</b><p>${esc(me.fullName)} · ${esc(me.email)} · Role: ${esc(me.role)}</p></div>`);
  document.getElementById("f").onsubmit = async (e) => {
    e.preventDefault();
    const body = {};
    ["organisation_name", "organisation_email", "organisation_phone", "payout_bank_name", "payout_sort_code", "payout_account_last4", "platform_fee_percent", "checkin_opens_minutes", "refund_policy"].forEach((k) => { body[k] = document.getElementById("s_" + k).value; });
    try { await api("PUT", "/settings", body); document.getElementById("out").innerHTML = `<span class="success">Saved.</span>`; } catch (err) { document.getElementById("out").innerHTML = errBox(err); }
  };
}

/* ---------------- Router ---------------- */
async function render() {
  const hash = location.hash.replace(/^#\/?/, "") || "dashboard";
  const [page, arg] = hash.split("/");
  if (!token && page !== "signin") { viewSignin(); return; }
  if (token && !me) { try { me = (await api("GET", "/auth/me")).user; } catch { token = ""; viewSignin(); return; } }
  try {
    if (page === "signin") return viewSignin();
    if (page === "dashboard") return await viewDashboard();
    if (page === "events") return await viewEvents();
    if (page === "event") return await viewEventDetail(arg);
    if (page === "new-event") return await viewNewEvent();
    if (page === "venues") return await viewVenues();
    if (page === "tiers") return await viewTiers(arg);
    if (page === "bookings") return await viewBookings();
    if (page === "booking") return await viewBookingDetail(arg);
    if (page === "checkin") return await viewCheckin();
    if (page === "attendees") return await viewAttendees(arg);
    if (page === "payouts") return await viewPayouts();
    if (page === "reports") return await viewReports();
    if (page === "settings") return await viewSettings();
    return await viewDashboard();
  } catch (e) { app.innerHTML = `<div style="padding:40px">${errBox(e)}</div>`; }
}
window.addEventListener("hashchange", render);
render();
