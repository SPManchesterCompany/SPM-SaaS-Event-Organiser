<div align="center">

# 🎟️ EventBook — Event Organiser SaaS

**Enterprise-grade, zero-dependency event management, tiered ticketing, box-office ledger, single-admission QR check-in, and transparent payout platform.**

[![CI](https://img.shields.io/github/actions/workflow/status/serviceprovidermanchester/spm-saas-event-organiser/ci.yml?branch=main&label=CI%20Build&style=for-the-badge)](https://github.com/serviceprovidermanchester/spm-saas-event-organiser/actions)
[![License: MIT](https://img.shields.io/badge/License-MIT-6D28D9.svg?style=for-the-badge)](LICENSE)
[![PRs Welcome](https://img.shields.io/badge/PRs-Welcome-C026D3.svg?style=for-the-badge)](CONTRIBUTING.md)
[![GitHub Stars](https://img.shields.io/github/stars/serviceprovidermanchester/spm-saas-event-organiser?style=for-the-badge&color=4C1D95)](https://github.com/serviceprovidermanchester/spm-saas-event-organiser/stargazers)
[![GitHub Forks](https://img.shields.io/github/forks/serviceprovidermanchester/spm-saas-event-organiser?style=for-the-badge&color=4C1D95)](https://github.com/serviceprovidermanchester/spm-saas-event-organiser/network/members)

[![Node.js](https://img.shields.io/badge/Node.js-22.5%2B%20Zero%20Deps-339933?style=flat-square&logo=node.js&logoColor=white)](https://nodejs.org/)
[![SQLite](https://img.shields.io/badge/Database-SQLite%20(node%3Asqlite)-003B57?style=flat-square&logo=sqlite&logoColor=white)](https://www.sqlite.org/)
[![REST API](https://img.shields.io/badge/REST%20API-36%20Endpoints%20%2B%20Health-6D28D9?style=flat-square)](#api-endpoints)
[![Dashboard Views](https://img.shields.io/badge/Web%20Dashboard-14%20Views-C026D3?style=flat-square)](#screenshots--14-live-views)
[![Docker Ready](https://img.shields.io/badge/Docker-Ready-2496ED?style=flat-square&logo=docker&logoColor=white)](Dockerfile)

### Built with ❤️ by [SPManchester Private Limited](https://www.spmanchester.com)

[Overview](#overview) · [Architecture](#system-architecture) · [Screenshots](#screenshots--14-live-views) · [Quick Start](#installation--quick-start) · [API Reference](#api-endpoints) · [Roadmap](#roadmap) · [Support](#about-spmanchester-private-limited)

</div>

---

## 📖 Overview

**EventBook — Event Organiser SaaS** is a full-stack, production-verified event operations platform engineered by **[SPManchester Private Limited](https://www.spmanchester.com)**. Designed as the organiser-side command centre for live event promoters (such as *Manchester Nights Collective*), a single Node.js process serves both a **36-endpoint REST API** and a **14-view Single-Page Application (SPA)** dashboard with **zero external runtime dependencies**.

### The Problem It Solves

Small and mid-sized live events are frequently managed across fragmented spreadsheets, email threads, and disconnected door lists — leading to oversold tiers, duplicate ticket entries, manual reconciliation errors, and opaque platform fees.

**EventBook Organiser** replaces fragile manual workflows with a single, server-enforced transactional ledger:
- **Zero Overselling:** Tier capacities are enforced synchronously at the database and API layer (`409 SOLD_OUT` / `409 INSUFFICIENT_CAPACITY`).
- **One Code Per Ticket Unit:** Every ticket receives a unique `EBT-` door code and QR-style payload (`EVENTBOOK://<code>/<reference>`), ensuring group bookings check in person-by-person.
- **Single-Admission Enforcement:** First scan admits; repeat scans return `409 ALREADY_CHECKED_IN` with the exact original admission timestamp; cancelled tickets return `409 TICKET_VOID`.
- **Transparent Integer-Pence Accounting:** All money is stored and computed in integer pence (`*_pence`), and payouts equal confirmed booking revenue to the penny with an explicit `£0.00` platform fee.

As part of **SPManchester Private Limited's** end-to-end digital product suite (spanning Web, Mobile, and SaaS), EventBook Organiser powers the exact event catalogue, `EB-` booking references, and `EBT-` ticket codes consumed by audience-facing mobile ticketing apps.

---

## 🏗 System Architecture

```mermaid
flowchart LR
    subgraph Client["Web Dashboard SPA (14 Views)"]
        UI["Vanilla HTML / CSS / JS\nHash Router + Fetch API"]
    end

    subgraph Server["Node.js 22.5+ Process (Zero Dependencies)"]
        HTTP["node:http Server\nPort 4100"]
        MW["Middleware\nBearer Auth · Role Guard · Validation"]
        Routes["36 REST Endpoints (/api/v1/*)\nEvents · Tiers · Bookings · Check-in · Payouts"]
        Crypto["node:crypto\nscrypt Passwords · EB-/EBT-/PO- Refs"]
    end

    subgraph Storage["Embedded Persistence"]
        SQLite[("node:sqlite (WAL Mode)\n12 Relational Tables")]
    end

    UI <-->|JSON / Static Assets| HTTP
    HTTP --> MW --> Routes
    Routes <--> Crypto
    Routes <--> SQLite
```

---

## ✨ Key Features

- **🔐 Role-Based Access Control (RBAC):** Dedicated `organiser`, `box-office`, and `door` staff accounts with per-user salted `scrypt` password hashes and expiring opaque bearer tokens (72h TTL). Every write endpoint enforces role permissions server-side.
- **🎪 Event, Line-Up & Venue Management:** Create events with line-ups and initial ticket tiers in one atomic flow, manage venue capacities and accessibility details, and transition events across `draft`, `published`, and `cancelled` states.
- **🎫 Hard-Capacity Tiered Ticketing:** Server-computed order totals prevent client-side price tampering. Tier capacity can never be reduced below the number of tickets already sold.
- **🚪 Live Door Check-In Desk:** Instant lookup and admission by `EBT-` code with real-time admitted vs. remaining arrival counts per event.
- **📒 Unified Bookings Ledger & Exact Cancellations:** Manage box-office and online orders in one view; cancelling a booking voids all associated `EBT-` ticket codes and restores tier capacity to the exact unit.
- **💷 Honest Payouts & Live Financial Reports:** Generate `PO-` payouts equal to `SUM(confirmed bookings)` minus an explicit `£0.00` fee. View gross revenue, ticket sell-through, and box-office vs. online channel splits computed live from the ledger.
- **⚡ Zero-Dependency Portability:** Runs directly on Node.js `22.5+` built-in modules (`node:http`, `node:sqlite`, `node:crypto`) — no `node_modules` bloat, instant cold starts, and effortless Docker deployment.

---

## 🛠 Tech Stack

| Layer | Technology | Purpose |
|---|---|---|
| **Runtime & API** | Node.js `22.5+` (`node:http`, `node:crypto`) | High-performance HTTP server, explicit router, and cryptographic utilities with zero third-party packages |
| **Database** | SQLite via `node:sqlite` | Embedded ACID-compliant relational ledger (12 tables, WAL mode, foreign-key enforcement) |
| **Frontend SPA** | Vanilla HTML5, CSS3, ES6+ JavaScript | 14-view organiser dashboard with hash routing, served directly by the backend process |
| **Security** | `scrypt` + Opaque Bearer Tokens | Per-user cryptographic salt hashing and server-validated session expiry |
| **Testing** | Native Node.js E2E Runner | 31 live HTTP assertions against a fresh SQLite instance (`tests/run-tests.js`) |
| **Containerisation** | Docker (`node:22-alpine`) | Production-ready container image with built-in `/health` check |

---

## 🖥 Screenshots — 14 Live Views

> Rendered at `1440×900` via [`preview/make_screenshots.py`](preview/make_screenshots.py) reflecting the live dashboard design and seeded dataset.

| Sign In | Dashboard | Events |
|---|---|---|
| ![Sign in](screenshots/01-sign-in.png) | ![Dashboard](screenshots/02-dashboard.png) | ![Events](screenshots/03-events.png) |

| Event Detail | New Event | Venues |
|---|---|---|
| ![Event detail](screenshots/04-event-detail.png) | ![New event](screenshots/05-new-event.png) | ![Venues](screenshots/06-venues.png) |

| Ticket Tiers | Bookings | Booking Detail |
|---|---|---|
| ![Ticket tiers](screenshots/07-ticket-tiers.png) | ![Bookings](screenshots/08-bookings.png) | ![Booking detail](screenshots/09-booking-detail.png) |

| Check-In Desk | Attendees | Payouts |
|---|---|---|
| ![Check-in desk](screenshots/10-check-in-desk.png) | ![Attendees](screenshots/11-attendees.png) | ![Payouts](screenshots/12-payouts.png) |

| Reports | Settings |
|---|---|
| ![Reports](screenshots/13-reports.png) | ![Settings](screenshots/14-settings.png) |

---

## 🚀 Installation & Quick Start

### Prerequisites

- **Node.js `>= 22.5.0`** (required for built-in `node:sqlite`)
- *(Optional)* **Docker** for containerised deployment

### 1. Clone the Repository

```bash
git clone https://github.com/serviceprovidermanchester/spm-saas-event-organiser.git
cd spm-saas-event-organiser
```

### 2. Configure Environment Variables

Copy the example environment file and adjust values if needed (all variables have sensible defaults):

```bash
cp .env.example .env
```

| Variable | Default | Description |
|---|---|---|
| `PORT` | `4100` | HTTP port for both the web dashboard and REST API |
| `HOST` | `0.0.0.0` | Network interface bind address |
| `DB_PATH` | `./backend/data/eventbook-organiser.sqlite` | Path to the SQLite database file |

### 3. Start the Application

No `npm install` is required — there are zero external dependencies:

```bash
npm start
```

The server automatically initializes and seeds the SQLite database on first start:
- **Web Dashboard:** `http://localhost:4100/`
- **Health Endpoint:** `http://localhost:4100/health`

### 4. Run with Docker (Optional)

```bash
docker build -t spm-eventbook-organiser .
docker run -p 4100:4100 --name eventbook-organiser spm-eventbook-organiser
```

---

## 💻 Usage Examples

### Seeded Staff Demo Accounts

| Role | Email | Password | Permissions |
|---|---|---|---|
| **Organiser** | `nia.patel@eventbook.co.uk` | `Events2026!` | Full access (events, venues, tiers, bookings, payouts, reports, settings) |
| **Box Office** | `tom.reilly@eventbook.co.uk` | `Tickets2026!` | Ticket sales, bookings, and cancellations |
| **Door Staff** | `jade.okafor@eventbook.co.uk` | `Door2026!` | Ticket lookup and single-admission check-in |

### API Quick Walkthrough (`curl`)

```bash
# 1. Verify service health
curl http://localhost:4100/health

# 2. Authenticate as Box Office staff to obtain a bearer token
curl -X POST http://localhost:4100/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"tom.reilly@eventbook.co.uk","password":"Tickets2026!"}'

# 3. Create a multi-tier booking (server computes total & issues EBT- codes)
curl -X POST http://localhost:4100/api/v1/bookings \
  -H "Authorization: Bearer <TOKEN>" \
  -H "Content-Type: application/json" \
  -d '{"eventId":1,"attendeeName":"Alex Morgan","attendeeEmail":"alex@example.com","items":[{"tierId":1,"quantity":2}]}'
```

### Run Syntax Checks & Live End-to-End Tests

```bash
npm run check   # Syntax-checks all backend, frontend, and test JS files
npm test        # Launches a temporary server on port 4199 and runs 31 live assertions
```

---

## 🔌 API Endpoints

Base URL: `/api/v1` · Full technical specification in [`docs/TRD.md`](docs/TRD.md) and live test evidence in [`docs/VERIFICATION.md`](docs/VERIFICATION.md).

| Domain | Endpoints |
|---|---|
| **Health** | `GET /health` · `GET /api/v1/health` |
| **Auth** | `POST /auth/register` · `POST /auth/login` · `GET /auth/me` · `PUT /auth/profile` · `POST /auth/logout` |
| **Dashboard & Reference** | `GET /dashboard` · `GET /categories` |
| **Events** | `GET /events` · `POST /events` · `GET /events/:id` · `PUT /events/:id` · `PATCH /events/:id/status` |
| **Venues** | `GET /venues` · `POST /venues` · `GET /venues/:id` · `PUT /venues/:id` |
| **Ticket Tiers** | `GET /events/:id/tiers` · `POST /events/:id/tiers` · `PUT /tiers/:id` · `DELETE /tiers/:id` |
| **Bookings** | `POST /bookings` · `GET /bookings` · `GET /bookings/:id` · `PATCH /bookings/:id/cancel` |
| **Check-In Desk** | `GET /checkin/lookup` · `POST /checkin` · `GET /events/:id/checkin-stats` |
| **Attendees** | `GET /attendees?eventId=` |
| **Payouts** | `GET /payouts` · `POST /payouts` · `GET /payouts/:id` · `PATCH /payouts/:id/pay` |
| **Reports** | `GET /reports/summary` · `GET /reports/sales` |
| **Settings** | `GET /settings` · `PUT /settings` |

---

## 📂 Repository Structure

```text
spm-saas-event-organiser/
├── .github/workflows/
│   └── ci.yml                 # Automated syntax & E2E verification workflow
├── backend/
│   ├── package.json           # Backend package metadata & scripts
│   ├── README.md              # Backend module notes
│   └── src/
│       ├── server.js          # HTTP entry point (PORT 4100)
│       ├── app.js             # Router, middleware pipeline & SPA static host
│       ├── db.js              # SQLite connection, WAL pragmas & schema migration
│       ├── seed.js            # Idempotent database seeder
│       ├── seed-data.js       # Realistic Manchester Nights Collective dataset
│       ├── middleware/        # RBAC auth, request validation & error handling
│       ├── routes/            # 12 domain route modules (36 endpoints)
│       └── utils/             # JSON responders, scrypt/token helpers & DTO shapes
├── database/
│   ├── README.md              # Schema design notes
│   ├── schema.sql             # Canonical 12-table SQLite DDL
│   └── seed.sql               # Full SQL seed snapshot
├── docs/
│   ├── PRD.md                 # Product Requirements Document
│   ├── TRD.md                 # Technical Requirements & Architecture Document
│   └── VERIFICATION.md        # Live E2E verification report (31/31 passing)
├── preview/
│   └── make_screenshots.py    # Automated 1440×900 screenshot generator
├── screenshots/               # 14 dashboard view renders
├── tests/
│   └── run-tests.js           # Live HTTP end-to-end test suite
├── web/
│   ├── index.html             # Dashboard SPA shell
│   ├── styles.css             # Design system stylesheet
│   └── app.js                 # Hash router & API-wired views
├── .dockerignore
├── .env.example               # Environment variable template
├── .gitignore
├── CODE_OF_CONDUCT.md         # Community standards
├── CONTRIBUTING.md            # Contribution & commit guidelines
├── Dockerfile                 # Production container definition
├── LICENSE                    # MIT License (SPManchester Private Limited)
├── package.json               # Root workspace scripts & metadata
├── README.md                  # Project documentation
└── SECURITY.md                # Security vulnerability reporting policy
```

---

## 🗺 Roadmap

- [x] Zero-dependency Node.js REST API (36 endpoints) + SQLite ledger (12 tables)
- [x] 14-view SPA dashboard with role-based staff authentication
- [x] Server-enforced tier capacity, `EBT-` ticket codes, and single-admission check-in
- [x] Live E2E test suite & GitHub Actions CI pipeline
- [ ] CSV / PDF export for attendee manifests and financial payout statements
- [ ] Webhook notifications for external ticket-wallet and accounting integrations
- [ ] Multi-currency support alongside GBP integer-pence accounting

---

## 🤝 Contributing & Governance

Contributions are always welcome! Please review our guidelines before submitting a pull request:

- [Contributing Guidelines](CONTRIBUTING.md) — Branching, Conventional Commits, and architecture rules
- [Code of Conduct](CODE_OF_CONDUCT.md) — Community expectations
- [Security Policy](SECURITY.md) — Responsible vulnerability disclosure

---

## 👤 Author & Star History

- **Author:** **Sayed Mudassar Akbar**
- **Organisation:** **SPManchester Private Limited**
- **License:** [MIT License](LICENSE) — `Copyright (c) 2026 SPManchester Private Limited`

If this project helps your team or inspires your architecture, please consider giving it a **⭐ Star** on GitHub!

---

## 🏢 About SPManchester Private Limited

**SPManchester Private Limited** is a software engineering company specialising in **Web Design & Development**, **Mobile App Development**, and **Custom Enterprise SaaS Solutions**. We build reliable, zero-bloat, production-verified software systems tailored to real-world business operations.

- 🌐 **Website:** [www.spmanchester.com](https://www.spmanchester.com)
- 💼 **Portfolio:** [www.spmanchester.com/projects](https://www.spmanchester.com/projects)
- 📧 **Contact & Support:** [info@spmanchester.com](mailto:info@spmanchester.com)
- 🐙 **GitHub:** [github.com/serviceprovidermanchester](https://github.com/serviceprovidermanchester)
- 🔗 **LinkedIn:** [linkedin.com/company/spmanchester](https://www.linkedin.com/company/spmanchester)

<div align="center">
  <sub>© 2026 SPManchester Private Limited. All rights reserved under the MIT License.</sub>
</div>
