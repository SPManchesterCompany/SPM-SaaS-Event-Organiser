# Contributing to EventBook — Event Organiser SaaS

Thank you for your interest in contributing to **EventBook — Event Organiser SaaS**, maintained by **SPManchester Private Limited** ([www.spmanchester.com](https://www.spmanchester.com)) and authored by **Sayed Mudassar Akbar**.

We welcome bug reports, documentation improvements, test coverage additions, and feature pull requests that align with our zero-dependency architecture.

---

## 📋 Code of Conduct

All contributors and maintainers are expected to abide by our [Code of Conduct](CODE_OF_CONDUCT.md).

---

## 🚀 Getting Started

1. **Fork & Clone** the repository:
   ```bash
   git clone https://github.com/serviceprovidermanchester/spm-saas-event-organiser.git
   cd spm-saas-event-organiser
   ```
2. **Verify your Node.js version** (`>= 22.5.0` required for `node:sqlite`):
   ```bash
   node --version
   ```
3. **Run the verification suite** before making any changes:
   ```bash
   npm run check
   npm test
   ```

---

## 🌿 Branch & Commit Conventions

We follow [Conventional Commits](https://www.conventionalcommits.org/):

- `feat:` — New feature or API capability
- `fix:` — Bug fix
- `docs:` — Documentation updates
- `refactor:` — Code restructuring without changing behaviour
- `test:` — Adding or updating tests
- `chore:` — Maintenance, CI, or build configuration

Example: `feat(checkin): include venue name in door lookup response`

Create feature branches from `main`:

```bash
git checkout -b feat/your-feature-name
```

---

## 🏗 Architecture Guidelines

- **Zero External Runtime Dependencies:** Keep `backend/` strictly using Node.js built-in modules (`node:http`, `node:sqlite`, `node:crypto`, `node:fs`, `node:path`).
- **Integer Money:** All monetary calculations must remain in integer pence (`*_pence`). Never use floating-point arithmetic for currency.
- **Server-Enforced Invariants:** Capacity checks, ticket code generation (`EBT-`), and payout calculations (`gross - fee`) must always execute on the server.
- **Test Coverage:** Any new endpoint or business rule change must include live assertions in `tests/run-tests.js`.

---

## 🐛 Reporting Issues

Before opening a new issue, please check existing issues. When reporting a bug, include:

- Node.js version and OS
- Steps to reproduce
- Expected vs. actual behaviour
- Relevant API status code / error payload

For commercial inquiries or enterprise support, contact **SPManchester Private Limited** at [info@spmanchester.com](mailto:info@spmanchester.com).
