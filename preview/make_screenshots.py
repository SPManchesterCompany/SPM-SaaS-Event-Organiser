#!/usr/bin/env python3
"""
Renders a PNG of every view of the EventBook Organiser SaaS dashboard at
1440x900 (drawn at 1.5x for sharpness) into ../screenshots/.

The drawings replicate the web dashboard's real design system
(web/styles.css): violet #6D28D9 sidebar gradient into fuchsia #C026D3,
#f6f3fb background, white cards, and the same seeded copy, events,
prices and people as the running product itself.
"""
import os
from PIL import Image, ImageDraw, ImageFont

S = 1.5
W, H = int(1440 * S), int(900 * S)
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "screenshots")
os.makedirs(OUT, exist_ok=True)

VIOLET = (109, 40, 217); VIOLET_D = (76, 29, 149); FUCHSIA = (192, 38, 211)
FUCH_L = (240, 171, 252); BG = (246, 243, 251); WHITE = (255, 255, 255)
LINE = (231, 222, 245); INK = (34, 19, 53); MUTED = (111, 100, 128)
OK = (21, 128, 61); OK_BG = (220, 252, 231); BAD = (185, 28, 28); BAD_BG = (254, 226, 226)
WARN = (180, 83, 9); WARN_BG = (254, 243, 199); PILL_BG = (237, 233, 254); TH_BG = (241, 234, 253)

FD = "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"
FB = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
def F(size, bold=False):
    return ImageFont.truetype(FB if bold else FD, int(size * S))

def wrap(d, text, font, maxw):
    words, lines, cur = str(text).split(), [], ""
    for wd in words:
        t = (cur + " " + wd).strip()
        if d.textlength(t, font=font) <= maxw: cur = t
        else:
            if cur: lines.append(cur)
            cur = wd
    if cur: lines.append(cur)
    return lines

NAV = ["Dashboard", "Events", "New Event", "Venues", "Bookings", "Check-in Desk", "Attendees", "Payouts", "Reports", "Settings"]

class Page:
    def __init__(self, active=None):
        self.img = Image.new("RGB", (W, H), BG)
        self.d = ImageDraw.Draw(self.img)
        if active is not None:
            self.sidebar(active)
            self.x0 = 248
        else:
            self.x0 = 0
        self.y = 30
    def sidebar(self, active):
        d = self.d
        sw = int(248 * S)
        for i in range(sw):
            t = i / sw
            c = tuple(int(VIOLET_D[j] + (FUCHSIA[j] - VIOLET_D[j]) * t) for j in range(3))
            d.line([(i, 0), (i, H)], fill=c)
        d.text((18 * S, 22 * S), "EventBook", font=F(21, True), fill=WHITE)
        self.para_at(18, 52, "Organiser SaaS · Manchester Nights Collective", 11.5, (230, 220, 255), 210)
        y = 108
        for item in NAV:
            if item == active:
                d.rounded_rectangle([10 * S, y * S, 238 * S, (y + 38) * S], 10 * S, fill=WHITE)
                d.text((22 * S, (y + 9) * S), item, font=F(14, True), fill=VIOLET_D)
            else:
                d.text((22 * S, (y + 9) * S), item, font=F(14), fill=(239, 233, 255))
            y += 44
        d.line([16 * S, 800 * S, 232 * S, 800 * S], fill=(255, 255, 255), width=1)
        d.text((18 * S, 812 * S), "Nia Patel", font=F(12.5, True), fill=WHITE)
        d.text((18 * S, 834 * S), "nia.patel@eventbook.co.uk · organiser", font=F(11), fill=(230, 220, 255))
        d.text((18 * S, 856 * S), "Sign out", font=F(11.5, True), fill=WHITE)
    def para_at(self, x, y, s, size, color, maxw, bold=False, lh=None):
        lh = lh or int(size * 1.45)
        for ln in wrap(self.d, s, F(size, bold), maxw * S):
            self.d.text((x * S, y * S), ln, font=F(size, bold), fill=color); y += lh
        return y
    def title(self, t, sub):
        x = self.x0 + 34
        self.d.text((x * S, self.y * S), t, font=F(26, True), fill=INK)
        self.y += 36
        self.y = self.para_at(x, self.y, sub, 13.5, MUTED, 1100) + 14
        return x
    def card(self, x, y, w, h, fill=WHITE):
        self.d.rounded_rectangle([x * S, y * S, (x + w) * S, (y + h) * S], 14 * S, fill=fill, outline=LINE, width=max(1, int(S)))
        return y + h
    def stat(self, x, y, w, n, l):
        self.card(x, y, w, 92)
        self.d.text(((x + 18) * S, (y + 14) * S), str(n), font=F(27, True), fill=VIOLET_D)
        self.d.text(((x + 18) * S, (y + 56) * S), l, font=F(12.5), fill=MUTED)
        return y + 108
    def pill(self, x, y, text, kind=""):
        bgc, col = {"ok": (OK_BG, OK), "bad": (BAD_BG, BAD), "warn": (WARN_BG, WARN)}.get(kind, (PILL_BG, VIOLET_D))
        wdt = int(self.d.textlength(text, font=F(11.5, True)) / S) + 20
        self.d.rounded_rectangle([x * S, y * S, (x + wdt) * S, (y + 24) * S], 12 * S, fill=bgc)
        self.d.text(((x + 10) * S, (y + 4) * S), text, font=F(11.5, True), fill=col)
        return x + wdt + 8
    def table(self, x, y, w, headers, rows, widths):
        total = sum(widths); widths = [int(ww * w / total) for ww in widths]
        self.d.rounded_rectangle([x * S, y * S, (x + w) * S, (y + 40 + len(rows) * 52) * S], 12 * S, fill=WHITE, outline=LINE, width=1)
        self.d.rectangle([x * S, y * S, (x + w) * S, (y + 40) * S], fill=TH_BG)
        cx = x + 14
        for htxt, ww in zip(headers, widths):
            self.d.text((cx * S, (y + 12) * S), htxt.upper(), font=F(11.5, True), fill=VIOLET_D); cx += ww
        yy = y + 40
        for row in rows:
            cx = x + 14
            for cell, ww in zip(row, widths):
                lines = wrap(self.d, cell, F(13), (ww - 12) * S)
                for li, ln in enumerate(lines[:2]):
                    self.d.text((cx * S, (yy + 8 + li * 17) * S), ln, font=F(13, li == 0 and False), fill=INK)
                cx += ww
            yy += 52
            if yy < y + 40 + len(rows) * 52:
                self.d.line([x * S, yy * S, (x + w) * S, yy * S], fill=LINE, width=1)
        return y + 40 + len(rows) * 52 + 16
    def button(self, x, y, label, kind="primary", w=None):
        w = w or int(self.d.textlength(label, font=F(13.5, True)) / S) + 34
        fill = {"primary": VIOLET, "fuchsia": FUCHSIA, "danger": BAD, "ghost": WHITE}[kind]
        col = WHITE if kind != "ghost" else VIOLET
        self.d.rounded_rectangle([x * S, y * S, (x + w) * S, (y + 40) * S], 10 * S, fill=fill, outline=VIOLET if kind == "ghost" else fill, width=1)
        tw = self.d.textlength(label, font=F(13.5, True))
        self.d.text(((x * S) + (w * S - tw) / 2, (y + 10) * S), label, font=F(13.5, True), fill=col)
        return y + 52
    def input(self, x, y, w, label, value, ph=False):
        self.d.text((x * S, y * S), label, font=F(12.5, True), fill=VIOLET_D); y += 20
        self.card(x, y, w, 44)
        self.d.text(((x + 12) * S, (y + 12) * S), value, font=F(13.5), fill=MUTED if ph else INK)
        return y + 58
    def save(self, name):
        self.img.save(os.path.join(OUT, name))
        print("screenshot", name)

MW = 1440 - 248 - 68  # main width

# ---------------- 01 Sign in ----------------
p = Page()
p.d.rectangle([0, 0, W, H], fill=VIOLET_D)
for i in range(W):
    t = i / W
    c = tuple(int(VIOLET_D[j] + (FUCHSIA[j] - VIOLET_D[j]) * t) for j in range(3))
    p.d.line([(i, 0), (i, H)], fill=c)
p.card(510, 180, 420, 540)
p.d.text((546 * S, 216 * S), "EventBook", font=F(28, True), fill=VIOLET_D)
y = p.para_at(546, 262, "Organiser sign in — run events, tiers, bookings, door check-in and payouts for Manchester Nights Collective.", 13.5, MUTED, 348)
y = p.input(546, y + 14, 348, "Email address", "nia.patel@eventbook.co.uk")
y = p.input(546, y, 348, "Password", "••••••••••")
y = p.button(546, y + 6, "Sign in", "primary", w=348)
p.para_at(546, y + 8, "Staff accounts — Organiser: nia.patel@eventbook.co.uk / Events2026! · Box office: tom.reilly@eventbook.co.uk / Tickets2026! · Door: jade.okafor@eventbook.co.uk / Door2026!", 11.5, MUTED, 348)
p.save("01-sign-in.png")

# ---------------- 02 Dashboard ----------------
p = Page("Dashboard"); x = p.title("Dashboard", "The whole programme at a glance — sales, doors and money owed.")
y = p.y
for i, (n, l) in enumerate([("116", "Tickets sold"), ("£1,493", "Gross revenue (confirmed)"), ("6", "Published events"), ("1", "Checked in at the door"), ("6", "Confirmed bookings"), ("£0", "Payouts pending")]):
    p.stat(x + (i % 3) * 380, y + (i // 3) * 108, 364, n, l)
y += 232
p.d.text((x * S, y * S), "Upcoming events", font=F(18, True), fill=INK); y += 30
y = p.table(x, y, MW, ["Event", "Date", "Sold", "Revenue"], [
    ["Indie Nights: The Ferns + Velvet Parade", "2026-11-20 · 19:30", "5 / 190", "£106"],
    ["Deansgate Comedy Friday", "2026-11-27 · 20:00", "2 / 144", "£30"],
    ["Northern Quarter Street Food Market", "2026-11-28 · 11:00", "0 / 450", "£0"],
    ["Warehouse Disco: Coral Nights", "2026-12-04 · 22:00", "104 / 325", "£1,272"],
], [520, 220, 160, 160])
p.d.text((x * S, y * S), "Latest bookings", font=F(18, True), fill=INK); y += 30
p.table(x, y, MW, ["Reference", "Attendee", "Event", "Total"], [
    ["EB-······", "Grace Okafor", "Deansgate Comedy Friday", "£30"],
    ["EB-······", "The Ahmed Family", "Salford Quays Winter Lights Family Day", "£21"],
    ["EB-······", "Sofia Bennett", "Warehouse Disco: Coral Nights", "£72"],
], [160, 260, 480, 160])
p.save("02-dashboard.png")

# ---------------- 03 Events ----------------
p = Page("Events"); x = p.title("Events", "Every event on the programme, with live sales and door progress.")
p.table(x, p.y, MW, ["Event", "Venue", "Date", "Sold", "Revenue"], [
    ["Indie Nights: The Ferns + Velvet Parade — Live Music", "Band on the Wall", "2026-11-20", "5 / 190", "£106"],
    ["Deansgate Comedy Friday — Comedy", "The Laughter Loft", "2026-11-27", "2 / 144", "£30"],
    ["Northern Quarter Street Food Market — Food & Drink", "Northern Quarter Food Yard", "2026-11-28", "0 / 450", "£0"],
    ["Warehouse Disco: Coral Nights — Nightlife", "Canvas Ancoats", "2026-12-04", "104 / 325", "£1,272"],
    ["Salford Quays Winter Lights Family Day — Family", "The Quays Stage", "2026-12-06", "2 / 800", "£21"],
    ["Chorlton Choir: Carols by Candlelight — Live Music", "Chorlton Green Hall", "2026-12-19", "0 / 300", "£0"],
], [480, 220, 130, 110, 110])
p.save("03-events.png")

# ---------------- 04 Event detail ----------------
p = Page("Events"); x = p.title("Indie Nights: The Ferns + Velvet Parade", "Live Music · Band on the Wall, Northern Quarter · 2026-11-20 · Doors 19:00 · 14+ (under-16s with an adult)")
y = p.y
p.card(x, y, MW, 168)
yy = p.para_at(x + 20, y + 16, "About", 14, INK, 1000, True)
yy = p.para_at(x + 20, yy + 2, "Two of Manchester's most talked-about guitar bands share the Band on the Wall stage for one night.", 13.5, INK, 1080)
px = x + 20
for txt, kind in [("published", "ok"), ("Sold 5 / 190", ""), ("Revenue £106", ""), ("Checked in 0", "")]:
    px = p.pill(px, yy + 8, txt, kind)
yy = p.button(x + 20, yy + 44, "Manage ticket tiers") 
p.button(x + 240, yy - 52, "Attendee list", "ghost"); p.button(x + 420, yy - 52, "Open check-in desk", "ghost")
y += 184
p.card(x, y, MW, 110)
p.para_at(x + 20, y + 14, "Line-up", 14, INK, 300, True)
p.para_at(x + 20, y + 42, "19:45 — Velvet Parade · Main Stage · Opening set", 13.5, INK, 1000)
p.para_at(x + 20, y + 66, "21:00 — The Ferns · Main Stage · Headline set", 13.5, INK, 1000)
y += 126
p.d.text((x * S, y * S), "Ticket tiers", font=F(16, True), fill=INK); y += 28
p.table(x, y, MW, ["Tier", "Price", "Sold", "Remaining"], [
    ["General Admission", "£18.00", "2 / 120", "118"],
    ["Front Row Standing", "£28.00", "2 / 40", "38"],
    ["Concession", "£14.00", "1 / 30", "29"],
], [420, 160, 200, 200])
p.save("04-event-detail.png")

# ---------------- 05 New event ----------------
p = Page("New Event"); x = p.title("New Event", "Create an event with its first ticket tiers. It goes on sale exactly as the EventBook Tickets app sells it.")
y = p.y; p.card(x, y, MW, 560)
yy = p.input(x + 20, y + 18, MW - 40, "Title", "Northern Soul All-Nighter", ph=True)
xx1, xx2 = x + 20, x + 20 + (MW - 60) // 2 + 20
yy2 = p.input(xx1, yy, (MW - 60) // 2, "Category", "Nightlife")
p.input(xx2, yy, (MW - 60) // 2, "Venue", "Canvas Ancoats")
yy = yy2
yy2 = p.input(xx1, yy, (MW - 60) // 2, "Date", "2027-01-16")
p.input(xx2, yy, (MW - 60) // 2, "Start time", "21:00")
yy = yy2
yy = p.input(x + 20, yy, MW - 40, "Description", "All-night northern soul, original vinyl only…", ph=True)
yy = p.input(x + 20, yy, MW - 40, "First tier — name", "General Admission")
yy2 = p.input(xx1, yy, (MW - 60) // 2, "Price (pence)", "1500")
p.input(xx2, yy, (MW - 60) // 2, "Capacity", "100")
p.button(x + 20, yy2 + 8, "Create event")
p.save("05-new-event.png")

# ---------------- 06 Venues ----------------
p = Page("Venues"); x = p.title("Venues", "The rooms the programme plays in — capacities and access information kept current for every listing.")
y = p.y
venues = [
    ("Band on the Wall", "Northern Quarter · Capacity 450 · 1 events", "Manchester's legendary live music room — a lovingly restored Victorian venue with a copper-lined main room and superb sightlines."),
    ("The Laughter Loft", "Deansgate · Capacity 220 · 1 events", "A basement comedy club under Deansgate with cabaret seating and a low stage."),
    ("Chorlton Green Hall", "Chorlton · Capacity 300 · 1 events", "A community hall on Beech Road turned all-purpose arts space."),
    ("The Quays Stage", "Salford Quays · Capacity 800 · 1 events", "An open-air stage on the MediaCity piazza facing the water."),
    ("Northern Quarter Food Yard", "Northern Quarter · Capacity 350 · 1 events", "A covered yard of independent street-food traders, natural wine and DJs."),
    ("Canvas Ancoats", "Ancoats · Capacity 500 · 1 events", "A converted Ancoats warehouse split between a black-box theatre and a raw club space."),
]
for i, (n, meta, desc) in enumerate(venues):
    cx = x + (i % 3) * 380; cy = y + (i // 3) * 196
    p.card(cx, cy, 364, 180)
    p.para_at(cx + 18, cy + 14, n, 16, INK, 326, True)
    p.para_at(cx + 18, cy + 52, meta, 12, MUTED, 326)
    p.para_at(cx + 18, cy + 78, desc, 12.5, INK, 326)
p.save("06-venues.png")

# ---------------- 07 Ticket tiers ----------------
p = Page("Events"); x = p.title("Ticket Tiers — Warehouse Disco: Coral Nights", "Prices and capacities. Capacity can never drop below tickets already sold; overselling is impossible.")
y = p.table(x, p.y, MW, ["Tier", "Price", "Capacity", "Sold", "Remaining"], [
    ["Early Bird — Entry before midnight", "£12.00", "100", "100", "Sold out"],
    ["General Release — Entry all night", "£18.00", "200", "4", "196"],
    ["Group of Four — Four entries on one ticket line", "£60.00", "25", "0", "25"],
], [430, 130, 130, 110, 150])
p.card(x, y, MW, 190)
p.para_at(x + 20, y + 14, "Add a tier", 14, INK, 300, True)
yy = p.input(x + 20, y + 46, 520, "Name", "Final Release", ph=True)
p.input(x + 560, y + 46, 520, "Description", "Last release before doors", ph=True)
p.button(x + 20, yy + 4, "Add tier", "primary", w=130)
p.save("07-ticket-tiers.png")

# ---------------- 08 Bookings ----------------
p = Page("Bookings"); x = p.title("Bookings", "Every order across the programme — box office and online — with its EB- reference and door codes.")
p.table(x, p.y, MW, ["Reference", "Attendee", "Event", "Tickets", "Total", "Status"], [
    ["EB-······", "Grace Okafor", "Deansgate Comedy Friday", "2", "£30", "confirmed"],
    ["EB-······", "The Ahmed Family", "Salford Quays Winter Lights…", "2", "£21", "confirmed"],
    ["EB-······", "Sofia Bennett", "Warehouse Disco: Coral Nights", "4", "£72", "confirmed"],
    ["EB-······", "Warehouse Disco Group", "Warehouse Disco: Coral Nights", "100", "£1,200", "confirmed"],
    ["EB-······", "Liam Doyle", "Indie Nights: The Ferns…", "2", "£56", "confirmed"],
    ["EB-······", "Maya Rahman", "Indie Nights: The Ferns…", "3", "£50", "confirmed"],
], [130, 200, 330, 90, 100, 130])
p.save("08-bookings.png")

# ---------------- 09 Booking detail ----------------
p = Page("Bookings"); x = p.title("Booking EB-2F458A", "Indie Nights: The Ferns + Velvet Parade · 2026-11-20 · box-office · confirmed")
y = p.y; p.card(x, y, MW, 250)
p.para_at(x + 20, y + 16, "Attendee: Test Buyer (buyer@example.co.uk)", 14, INK, 900)
yy = p.table(x + 20, y + 52, MW - 40, ["Tier", "Qty", "Unit", "Line total"], [
    ["General Admission", "2", "£18.00", "£36.00"],
    ["Front Row Standing", "1", "£28.00", "£28.00"],
    ["Total", "", "", "£64.00"],
], [420, 110, 160, 180])
y += 266
p.card(x, y, MW, 190)
p.para_at(x + 20, y + 14, "Ticket codes (one per ticket)", 14, INK, 500, True)
for i, code in enumerate(["EBT-2F458A-ED8D", "EBT-2F458A-B7BC", "EBT-2F458A-B4DF"]):
    yy2 = y + 48 + i * 42
    p.pill(x + 20, yy2, "checked in" if i == 0 else "valid", "ok" if i == 0 else "")
    p.d.text(((x + 130) * S, (yy2 + 2) * S), code, font=F(14), fill=INK)
    p.d.text(((x + 360) * S, (yy2 + 2) * S), "General Admission" if i < 2 else "Front Row Standing", font=F(13), fill=MUTED)
p.save("09-booking-detail.png")

# ---------------- 10 Check-in desk ----------------
p = Page("Check-in Desk"); x = p.title("Check-in Desk", "Type or scan a ticket code. Each code admits exactly once — a second scan shows when it was first admitted.")
y = p.y; p.card(x, y, MW, 240)
yy = p.input(x + 20, y + 16, MW - 40, "Ticket code", "EBT-2F458A-ED8D")
p.button(x + 20, yy + 2, "Check in ticket", "fuchsia")
p.button(x + 220, yy + 2, "Look up only", "ghost")
p.d.rounded_rectangle([(x + 20) * S, (yy + 58) * S, (x + MW - 20) * S, (yy + 108) * S], 10 * S, fill=OK_BG)
p.para_at(x + 36, yy + 68, "✓ Admitted — Test Buyer · General Admission · Indie Nights: The Ferns + Velvet Parade", 13.5, OK, 1050, True)
y += 256
p.stat(x, y, 554, "1 / 8", "Admitted — Indie Nights: The Ferns + Velvet Parade")
p.stat(x + 570, y, 554, "7", "Still to arrive")
y += 118
p.card(x, y, MW, 120)
p.para_at(x + 20, y + 14, "Recently admitted", 14, INK, 400, True)
p.para_at(x + 20, y + 46, "EBT-2F458A-ED8D · Test Buyer · General Admission · admitted at the door", 13, MUTED, 1050)
p.save("10-check-in-desk.png")

# ---------------- 11 Attendees ----------------
p = Page("Attendees"); x = p.title("Attendees — Indie Nights: The Ferns + Velvet Parade", "One row per confirmed booking, with live door progress.")
y = p.y
for i, (n, l) in enumerate([("3", "Bookings"), ("8", "Tickets"), ("1", "Checked in")]):
    p.stat(x + i * 380, y, 364, n, l)
y += 124
p.table(x, y, MW, ["Reference", "Attendee", "Tickets", "Door"], [
    ["EB-······", "Liam Doyle — 2 × Front Row Standing", "2", "0 in"],
    ["EB-······", "Maya Rahman — 2 × General Admission, 1 × Concession", "3", "0 in"],
    ["EB-2F458A", "Test Buyer — 2 × General Admission, 1 × Front Row Standing", "3", "1 in"],
], [150, 560, 110, 130])
p.save("11-attendees.png")

# ---------------- 12 Payouts ----------------
p = Page("Payouts"); x = p.title("Payouts", "Payout rule: the full confirmed booking revenue for the event. Platform fee is £0.00 — nothing is deducted, nothing is hidden.")
y = p.y; p.card(x, y, MW, 140)
p.para_at(x + 20, y + 14, "Generate a payout", 14, INK, 400, True)
p.input(x + 20, y + 44, MW - 40, "Event", "Indie Nights: The Ferns + Velvet Parade — revenue £170.00")
y += 156
p.table(x, y, MW, ["Reference", "Event", "Gross", "Fee", "Payout", "Status"], [
    ["PO-7C575A", "Indie Nights: The Ferns + Velvet Parade", "£170.00", "£0.00", "£170.00", "paid"],
], [140, 420, 120, 100, 120, 110])
p.save("12-payouts.png")

# ---------------- 13 Reports ----------------
p = Page("Reports"); x = p.title("Reports", "Sales across the programme, straight from the live booking ledger.")
y = p.y
for i, (n, l) in enumerate([("£1,493", "Gross revenue"), ("116", "Tickets sold"), ("6", "Confirmed bookings"), ("1", "Checked in")]):
    p.stat(x + (i % 4) * 288, y, 272, n, l)
y += 124
p.d.text((x * S, y * S), "By event", font=F(17, True), fill=INK); y += 28
y = p.table(x, y, MW, ["Event", "Sold", "Revenue", "Checked in"], [
    ["Indie Nights: The Ferns + Velvet Parade", "5 / 190", "£106", "1"],
    ["Deansgate Comedy Friday", "2 / 144", "£30", "0"],
    ["Warehouse Disco: Coral Nights", "104 / 325", "£1,272", "0"],
    ["Salford Quays Winter Lights Family Day", "2 / 800", "£21", "0"],
], [520, 160, 160, 140])
p.d.text((x * S, y * S), "By channel", font=F(17, True), fill=INK); y += 28
p.table(x, y, MW, ["Channel", "Bookings", "Revenue"], [
    ["online", "4", "£243"],
    ["box-office", "2", "£1,250"],
], [300, 200, 200])
p.save("13-reports.png")

# ---------------- 14 Settings ----------------
p = Page("Settings"); x = p.title("Settings", "Organisation, payout destination and door policy for Manchester Nights Collective.")
y = p.y; p.card(x, y, MW, 600)
fields = [
    ("Organisation name", "Manchester Nights Collective"), ("Contact email", "hello@manchesternights.example.co.uk"),
    ("Contact phone", "0161 496 0880"), ("Payout account name", "Manchester Nights Collective Ltd"),
    ("Sort code", "20-45-11"), ("Account last 4 digits", "4821"),
    ("Platform fee (%)", "0"), ("Check-in opens (minutes before doors)", "90"),
]
yy = y + 8
for l, v in fields:
    yy = p.input(x + 20, yy, MW - 40, l, v)
p.button(x + 20, yy + 2, "Save settings")
p.para_at(x + 220, yy + 12, "Signed in as Nia Patel · organiser", 12.5, MUTED, 500)
p.save("14-settings.png")

print("All screenshots rendered to", os.path.abspath(OUT))
