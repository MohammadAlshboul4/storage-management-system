# Agent Instructions

Read this file first. It is the always-on handover point for any AI agent or developer working in this repository.

---

## What this project is

An inventory, production, and profit ERP for a bakery/sweets business. First customer: **Al-Qasr Al-Sharqi** (مخابز وحلويات القصر الشرقي); decision maker: the **CFO**. Built to be **resellable**: standalone install per customer, 100% swappable UI.

- **Stack:** `.NET 10` (Minimal APIs + EF Core 10), `SQL Server 2022 Express`, `React 19 PWA` (Vite, TypeScript), `Firebase Auth`, `Gemini` via `Microsoft.Extensions.AI`, `Docker + Docker Secrets + Caddy` on Contabo VPS.
- **Scale:** 5–10 users max, ~2 active concurrently. **Keep it simple.**

---

## Current status

- **Active milestone:** **Milestone 1 (`done`)** — Backend `M1-01..M1-06` & Frontend `M1-01..M1-06` done; Live E2E Exit Gate 1 passed (`52/52` xUnit, `28/28` Vitest, `2/2` live + MSW Playwright RTL tablet green, zero OpenAPI contract drift); all `PRD.md` v1.1 open questions resolved; `ADRs 0001–0007` locked.
- **Next milestone:** **Milestone 2 (`ready`)** — Google Auth, Live RBAC & Governance (`docs/architecture/unified-roadmap.md`).

---

## Where things live (single source of truth)

1. **`PRD.md`** (bilingual EN/AR): **what** to build. Keep both language blocks in sync on every requirement change.
2. **`GLOSSARY.md`**: canonical EN ↔ AR domain terms used in code, tickets, and chat.
3. **`docs/architecture/backend-blueprint.md`**: **how** to build backend & DB (request flow, tree, packages, resale checklist).
4. **`docs/architecture/frontend-blueprint.md`**: **how** to build `@erp/sdk`, `qasr-pwa`, the 6 locked RTL patterns, offline sync, and AI UI.
5. **`docs/architecture/unified-roadmap.md`** & **`docs/architecture/database-schema-3nf.md`**: canonical Milestones 1–7 contracts/gates and living 3NF schema.
6. **`docs/adr/`**: **why** major architectural choices were made — never contradict silently.
7. **`.scratch/<feature>/`**: active feature specs and numbered tickets (`.scratch/learning/` for `/teach` notes).
8. **`graphify-out/`**: shared project knowledge graph (`graph.json` for fast structure queries; `graph.html` interactive map).

---

## Mandatory on-demand rules (MUST read before acting)

To keep every-turn context lean without losing any rule, **you MUST read the matching file once per chat before proposing or editing in that scope**:

| Trigger / Scope | Required File to Read First |
| :--- | :--- |
| Touching `backend/**`, `database-schema-3nf.md`, EF migrations, or SQL | `backend/AGENTS.md` |
| Touching `frontend/**` (`@erp/sdk` or `apps/qasr-pwa`) | `frontend/AGENTS.md` |
| Starting/exiting a Milestone, writing/auditing specs or HTTP tickets, or changing any business rule, route, DTO name, `ProblemDetails` `code`, or ownership split | `docs/agents/protocols.md` |
| Advising on Gemini 4 model tiers (`Carbon`/`Neon`/`Hydrogen`), `New Chat` vs `/compact`, or running `/teach` | `docs/agents/developer-prefs.md` |
| Reading/creating tickets or naming domain entities / ADRs | `docs/agents/issue-tracker.md` & `docs/agents/domain.md` |

---

## Working with the developer (every-turn essentials)

- **Background:** `3-tier WinForms + ADO.NET + SQL Server` (newer to Web APIs, middleware, JWT, EF Core, Code-First). Map new concepts to that background; design **3NF** first, then Code-First (ADR-0002).
- **Style:** Reply concisely in the language the user writes in (default **English**). Prefer small examples over large code dumps unless implementing.
- **Post-ticket learning recap:** After completing every ticket, give a concise **5–6 bullet learning summary** mapped to `WinForms + ADO.NET + SQL Server` (save `/teach` deep dives in `.scratch/learning/`).
- **Context hygiene:** Suggest a **New Chat** after completing & committing a ticket, moving from planning to coding, or starting a Milestone; suggest **`/compact`** only mid-ticket if long. At chat start, read only `AGENTS.md` + scoped `AGENTS.md` + active ticket (+ `database-schema-3nf.md` when touching schema) — avoid loading full `PRD.md`/blueprints/ADRs unless needed. Proactively suggest the right Gemini 4 tier (`docs/agents/developer-prefs.md`).

---

## Non-negotiable engineering invariants (unless a new ADR says otherwise)

- **Strict package count:** Backend = `Erp.Core`, `Erp.Api`, `Erp.Tests` only (`backend/AGENTS.md`). Frontend = `@erp/sdk` (headless, zero UI) and `apps/qasr-pwa` only (`frontend/AGENTS.md`).
- **Server authority:** Business rules, permission checks, and price masking live on the server, never in the UI.
- **Precision & time:** Money = `decimal(18,3)`; `WAC` = `decimal(18,6)` (store full precision; round only for display). Store `UTC`; compute business dates & 24h window in `Asia/Amman` via server `TimeProvider`.
- **Write headers:** Every write request carries `Idempotency-Key` (GUID) and `X-Client-Created-At` (UTC ISO-8601) as **HTTP headers** validated by one shared endpoint filter (never duplicated in DTO bodies).
- **Resellability & secrets:** Zero customer-specific values in code (`SystemSettings`, `src/brand/`, or deploy config). Keep secrets and AI keys in Docker Secrets outside Git (never in `VITE_*`).
- **Schema discipline:** Schema changes only via EF Core migrations from reviewed 3NF designs in `database-schema-3nf.md` (never hand-edit DB).
- **Ownership, ripple rules & Milestone Exit Gate:** Dev Bilal (Backend/DB/DevOps/Deterministic Core) vs. Dev Musab (Frontend & M6 AI Agent) split, same-commit contract ripple, and mandatory live End-to-End Exit Gate before starting `Milestone N+1` are defined in `docs/agents/protocols.md`.
- **Bilingual documentation:** All human-facing `.md` docs (`PRD.md`, `docs/adr/*`, `docs/architecture/*`, `docs/agents/*`, `.scratch/*`) must be written bilingually with English and Arabic blocks stacked under each section and kept in sync. *(Exceptions: `GLOSSARY.md` and agent instruction files `AGENTS.md`, `backend/AGENTS.md`, `frontend/AGENTS.md` stay compact.)*
- **Auto-commit:** Create a clean, scoped local `git commit` automatically after every verified code or doc edit (never `git push` unless explicitly asked).

---

## Agent skills

### Issue tracker
Local markdown files under `.scratch/<feature>/`. See `docs/agents/issue-tracker.md`.

### Domain docs
Single-context: `GLOSSARY.md` + `docs/adr/` at the repo root. See `docs/agents/domain.md`.
