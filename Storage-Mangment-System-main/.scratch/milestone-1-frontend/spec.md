Status: in-progress

# Milestone 1 (Frontend — Dev Musab): Foundation, `@erp/sdk` Contract & Locked RTL UI Kit
# المرحلة 1 (الواجهة — Dev Musab): التأسيس، عقد `@erp/sdk`، والقالب البصري المقفل

> **Roadmap / خارطة الطريق:** [`../../docs/architecture/unified-roadmap.md`](../../docs/architecture/unified-roadmap.md) · **Blueprint / المخطط الهندسي:** [`../../docs/architecture/frontend-blueprint.md`](../../docs/architecture/frontend-blueprint.md) · **Decisions / القرارات:** [`ADR-0005`](../../docs/adr/0005-erp-sdk-separate-package-from-day-one.md), [`ADR-0006`](../../docs/adr/0006-lightweight-concurrency.md), [`ADR-0007`](../../docs/adr/0007-locked-ui-patterns-inside-app-no-shared-ui-package.md)

## Scope / النطاق
- **EN:** Establish the two-package `pnpm` workspace (`@erp/sdk` + `qasr-pwa`), typed OpenAPI + MSW transport (`IdempotencyKey`, `ClientCreatedAt`, `ServerClock`, Arabic `ProblemDetails`), the locked `unslop`-verified RTL UI Kit (`/dev/ui-kit`), the adaptive tablet `AppShell` reading `SystemSettings`, the end-to-end `Units` slice, and the live `Erp.Api` Done Gate.
- **AR:** تأسيس مساحة عمل `pnpm` بالحزمتين (`@erp/sdk` + `qasr-pwa`)، أنبوب النقل المطبوع مع `MSW` (`IdempotencyKey`، `ClientCreatedAt`، `ServerClock`، وأخطاء `ProblemDetails` العربية)، القالب البصري المقفل المفحوص بـ `unslop` (`/dev/ui-kit`)، هيكل التابلت المتكيف `AppShell` المرتبط بـ `SystemSettings`، شريحة `Units` الكاملة، وبوابة الربط الحي مع `Erp.Api`.

## Test Seams / مفاصل الاختبار
1. **SDK Transport Seam (Vitest):** `IdempotencyKey` & `ClientCreatedAt` injection, `ServerClock` (`Asia/Amman`), Arabic normalizer, `ProblemDetails` mapping, and `403` permission cache eviction.
2. **Tablet RTL UI Seam (Playwright + MSW → Live `Erp.Api`):** Landscape (`1024×768`) and portrait (`800×1280`) Arabic RTL flows for `SystemSettings` bootstrap and `Units` list/search/create.

## Tickets / التذاكر
See [`./issues/`](./issues/) (`01` through `06`).
