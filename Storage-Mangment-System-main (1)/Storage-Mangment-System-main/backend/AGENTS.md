# Backend & Database Agent Rules (`backend/`)

> Auto-loaded when working inside `backend/`, and **mandatory reading** before proposing or editing any file under `backend/**`, `docs/architecture/database-schema-3nf.md`, EF Core migrations, or SQL.

## Project & Architecture Boundaries (ADR-0003)
- **Strictly two backend projects plus tests:** `Erp.Core`, `Erp.Api`, `Erp.Tests`.
- **Forbidden:** Generic Repository / Unit of Work, AutoMapper, MediatR, FluentValidation, Redis, Hangfire, message buses, multi-tenancy (`TenantId`), or extra architecture layers.
- **One use case = one file** in `Erp.Core/Features/<Module>/...` containing the request `record` + response `record` + handler class, injecting `AppDbContext` directly. Keep `Erp.Api/Endpoints/*` thin HTTP wiring only.
- **Server authority:** All business rules, permission checks, and price masking live on the server, never in the UI.

## 3NF-First Schema & Migrations (ADR-0002)
- **Schema changes exclusively via EF Core migrations.** Never hand-edit SQL Server tables.
- **Milestone start sequence:** Document the milestone's new 3NF tables in `docs/architecture/database-schema-3nf.md` first, review them with **Dev Bilal**, translate to Code-First entities + `IEntityTypeConfiguration<T>`, and verify the EF Core migration applies cleanly on Docker SQL Server (`backend/docker-compose.dev.yml`) before building handlers.
- Keep `dotnet ef migrations has-pending-model-changes` passing in CI at all times.
- Never mark a migration acceptance criterion `[x]` or ticket `Status: done` until `dotnet ef database update` has succeeded against live Docker SQL Server (`backend/docker-compose.dev.yml`), not just `InMemoryDatabase`.

## Precision, Time & Arabic Normalization
- **Money:** `decimal` with `HasPrecision(18, 3)`. **`WAC`:** `decimal` with `HasPrecision(18, 6)`. Store full precision; round only for display.
- **Time:** Store all timestamps in `UTC`; compute business dates and the 24h **Back-Entry Window** in `Asia/Amman` using server time (`TimeProvider` via `BusinessClock`).
- **Arabic normalization:** Fold `[أإآ] → ا`, `ة → ه`, `ى → ي`, strip diacritics/tatweel, trim & collapse whitespace before uniqueness checks (`409 DUPLICATE_NAME`).

## HTTP, Write Headers & OpenAPI Contract (ADR-0006)
- **Write headers:** Every write request (`POST`/`PUT`/`PATCH`/`DELETE`) carries `Idempotency-Key` (GUID via `Guid.TryParse`, supporting UUID v4 & v7) and `X-Client-Created-At` (UTC ISO-8601) strictly as **HTTP headers** validated by one shared `EndpointFilter` — never duplicated inside request DTO bodies.
- **Strict OpenAPI numeric types:** Configure JSON serialization (`JsonNumberHandling.Strict`) so numeric fields (`int`, `byte`, `decimal`) emit strict JSON `integer`/`number` in `/openapi/v1.json` — **never** `number | string` unions (which break `@erp/sdk` `openapi-typescript` generation).
- **Unified errors:** Return RFC 9457 `ProblemDetails` with clear Arabic `detail`, stable machine `code` extension (`ProblemDetails.Extensions["code"]`), and `errors` dictionary on `400` validation failures, without leaking stack traces.
- **Handler-owned transactions:** Never start an ambient `BeginTransactionAsync()` inside `IdempotencyFilter` or any `IEndpointFilter` before `next(context)` — handlers open their own transactions for `UPDLOCK`, and nested transactions fail on SQL Server.
- **`.NET 10` `AddValidation()`:** Request DTOs must be `public` so `ValidationsGenerator` emits metadata; never invent undocumented `ProblemDetails` `code` strings without updating `PRD.md` & `unified-roadmap.md` in the same commit, always return `HttpValidationProblemDetails` (with `errors`) for `400` `VALIDATION_ERROR`, and preserve non-`400` `BadHttpRequestException` status codes.
- **Keep `Program.cs` test-free:** Never add test-only endpoint hooks to `Program.cs`; mount isolated test routes in `Erp.Tests` via `IStartupFilter`.

## Dependency & Environment Isolation
- Pin the `.NET` SDK in `backend/global.json`.
- Manage all NuGet versions centrally in `backend/Directory.Packages.props` with lock files (`packages.lock.json`; verify `dotnet restore Erp.slnx --locked-mode`).
- Run `dotnet-ef` locally via `backend/.config/dotnet-tools.json` (`dotnet tool restore`).
- Run local development and migration verification against Docker SQL Server 2022 Express (`backend/docker-compose.dev.yml`) to match Contabo production.
- Zero customer-specific constants in C# (`SystemSettings` or deploy config only); real secrets live in Docker Secrets outside Git.

## Local Run & Gate Gotchas
- **Project paths (no `src/` folder):** Run `dotnet ef` from `backend/` with `--project Erp.Core --startup-project Erp.Api`.
- **Live API startup:** Run `dotnet run --no-launch-profile --urls http://localhost:5000` from `backend/Erp.Api/` (so `ContentRootPath` resolves `appsettings.Development.json`), with `ASPNETCORE_ENVIRONMENT=Development`.
- **Dev CORS:** `FrontendUrl` supports comma-separated origins (dev includes both Vite `:5173` and Playwright `:4173`).
