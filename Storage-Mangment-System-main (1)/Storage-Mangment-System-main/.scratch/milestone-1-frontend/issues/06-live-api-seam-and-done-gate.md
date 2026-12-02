Status: done

# 06: Live `Erp.Api` Seam & Milestone 1 Done Gate / الربط الحي مع الباك إند وبوابة إنجاز المرحلة 1

**Blocked by / تعتمد على:** `05: End-to-End Units Slice & RTL Tablet E2E Verification` (+ Dev Bilal's local `Erp.Api` container on `http://localhost:5000` exposing `/openapi/v1.json`, `GET /api/settings/bootstrap`, and `GET`/`POST /api/units`)

## What to build / المطلوب بناؤه

### English (EN)
Wire `gen:api` and `qasr-pwa` directly to Dev Bilal's running `.NET 10` `Erp.Api` + SQL Server Docker stack (`http://localhost:5000`) via a single environment toggle (`VITE_USE_MOCKS=false`), confirming zero contract drift between MSW and the real backend and satisfying all four Milestone 1 Done Gate checks.

### العربية (AR)
ربط مولّد `gen:api` وتطبيق `qasr-pwa` مباشرة بحاوية `Erp.Api` (`.NET 10` + `SQL Server`) الخاصة بـ Dev Bilal على `http://localhost:5000` عبر متغير بيئة واحد (`VITE_USE_MOCKS=false`)، للتحقق من تطابق العقد 100% واجتياز بوابة إنجاز المرحلة الأولى (`Milestone 1 Done Gate`).

## Acceptance criteria / معايير القبول

### English (EN)
- [x] Running `pnpm gen:api` against live `http://localhost:5000/openapi/v1.json` regenerates `@erp/sdk` types and compiles with zero TypeScript errors.
- [x] With `VITE_USE_MOCKS=false`, `qasr-pwa` boots from seeded SQL Server `SystemSettings`, lists seeded units, and persists a newly created unit across page reloads.
- [x] Duplicate submission with the same `Idempotency-Key` header and server `ProblemDetails` (`detail`, `code`, `errors`) behave identically to the MSW suite.
- [x] Playwright RTL tablet smoke test passes against the live backend, and Milestone 1 status is updated to `done` in `docs/architecture/unified-roadmap.md` and `AGENTS.md`.

### العربية (AR)
- [x] يعيد أمر `pnpm gen:api` توليد أنواع `@erp/sdk` من `http://localhost:5000/openapi/v1.json` بصفر أخطاء TypeScript.
- [x] مع `VITE_USE_MOCKS=false`، يقلع التطبيق من `SystemSettings` المزروعة في SQL Server، ويعرض الوحدات المزروعة ويحفظ الوحدة الجديدة بعد تحديث الصفحة.
- [x] يتطابق سلوك تكرار ترويسة `Idempotency-Key` وأخطاء الخادم (`ProblemDetails`) تماماً مع محاكاة `MSW`.
- [x] يجتاز اختبار `Playwright` التابلت العربي أمام السيرفر الحي، وتُحدّث حالة المرحلة 1 إلى `done` في `docs/architecture/unified-roadmap.md` و`AGENTS.md`.
