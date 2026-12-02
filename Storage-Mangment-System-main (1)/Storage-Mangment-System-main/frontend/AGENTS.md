# Frontend Agent Rules (`frontend/`)

> Auto-loaded when working inside `frontend/`, and **mandatory reading** before proposing or editing any file under `frontend/**` (`@erp/sdk` or `apps/qasr-pwa`).

## Workspace & Package Boundaries (ADR-0005, ADR-0007)
- **Strictly two `pnpm` packages:**
  1. `packages/erp-sdk` (`@erp/sdk` — headless TypeScript + `@erp/sdk/react` hooks, **zero UI** / zero React DOM components — ADR-0005).
  2. `apps/qasr-pwa` (React 19 RTL tablet/desktop PWA — ADR-0007).
- **Forbidden:** Storybook, a third `@erp/ui` package, extra architecture layers, Redux/Zustand bloat where TanStack Query suffices, or exposing secrets / AI keys in `VITE_*` browser env vars.
- **Strict one-way dependency:** `qasr-pwa → @erp/sdk`, **never reverse**. `@erp/sdk` tests must stay 100% self-contained and never import from `qasr-pwa/src/mocks/`.

## Locked UI Patterns, RTL & Feature Boundaries
- **Compose locked `src/ui/` patterns:** Feature screens in `qasr-pwa/src/features/` must compose the locked `src/ui/` patterns with `<Money />` (nullable-safe for server-masked `null` prices).
- **Raw HTML ban in features:** Raw `<button>`, `<table>`, and `animate-pulse` inside `src/features/` are **forbidden** (raw HTML primitives live in `src/ui/primitives/` only).
- **App wiring vs. features:** Keep `qasr-pwa/src/app/` strictly for app wiring (`AppShell`, `Router`, `Providers`, `/dev/ui-kit`). Place `/login` & `/unauthorized` in `src/features/auth/` and `/dashboard` in `src/features/dashboard/`.
- **Logical RTL properties only:** Physical LTR/RTL classes (`ml-*`, `mr-*`, `pl-*`, `pr-*`, `left-*`, `right-*`) are **banned** across `src/features/`, `src/ui/patterns/`, and `src/ui/erp/` — always use logical classes (`ms-*`, `me-*`, `ps-*`, `pe-*`, `start-*`, `end-*`).

## Server Authority, Resellability & Contract Sync
- **Server authority:** Business rules, permission checks, 24h window enforcement, and price masking live on the server, never re-invented in the UI (UI only reflects server flags/capabilities and nullable masked fields).
- **100% swappable UI & zero hardcoded customer data:** Keep customer branding/colors/logos confined to `SystemSettings` and `src/brand/`. Never hardcode a bakery's name or labels in components.
- **Write headers:** Every write call sends `Idempotency-Key` (UUID) and `X-Client-Created-At` (UTC ISO-8601) via `@erp/sdk`'s shared HTTP client, never inside request body payloads.
- **OpenAPI generation:** Keep `@erp/sdk` types generated from `/openapi/v1.json` (`pnpm gen:api` against live `Erp.Api` at Milestone Exit Gates; `pnpm gen:api:stub` during parallel mock work).

## Local Run & Gate Gotchas
- **Build `@erp/sdk` before `typecheck`:** On a fresh install, run `pnpm --filter @erp/sdk build` (or `pnpm build`) before `pnpm typecheck` so `qasr-pwa` resolves `@erp/sdk`'s `dist/` declarations.
- **Playwright modes:** `pnpm test:e2e` defaults to MSW (`VITE_USE_MOCKS=true`); set `VITE_USE_MOCKS=false` to run against live `http://localhost:5000`.
