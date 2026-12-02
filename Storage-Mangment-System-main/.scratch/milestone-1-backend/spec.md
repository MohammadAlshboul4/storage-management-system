Status: in-progress

# Milestone 1 (Backend — Dev Bilal): Foundation, SQL Server Migrations, OpenAPI Contract & Deploy Skeleton
# المرحلة 1 (الخلفية — Dev Bilal): التأسيس، ترحيلات SQL Server، عقد OpenAPI، وهيكل النشر

> **Roadmap / خارطة الطريق:** [`../../docs/architecture/unified-roadmap.md`](../../docs/architecture/unified-roadmap.md) · **3NF Schema / مخطط 3NF:** [`../../docs/architecture/database-schema-3nf.md`](../../docs/architecture/database-schema-3nf.md) · **Blueprint / المخطط الهندسي:** [`../../docs/architecture/backend-blueprint.md`](../../docs/architecture/backend-blueprint.md) · **Decisions / القرارات:** [`ADR-0001`](../../docs/adr/0001-single-tenant-install-per-customer.md), [`ADR-0002`](../../docs/adr/0002-code-first-migrations-from-3nf-design.md), [`ADR-0003`](../../docs/adr/0003-two-projects-no-repository-no-mediator.md), [`ADR-0006`](../../docs/adr/0006-lightweight-concurrency.md)

---

## Problem Statement / توصيف المشكلة

### English (EN)
**Dev Musab** has built Milestone 1 frontend slices (`01–05`) against mocked responses (`MSW` + `m1-contract.json`), while the backend has just completed Ticket `01` (`.NET 10` solution scaffold & isolation). Without completing the remaining SQL Server Code-First migrations, unified Arabic error handling, day-one idempotency headers, and live endpoints (`GET /api/settings/bootstrap`, `GET/POST /api/units`) matching `@erp/sdk` schema names byte-for-byte, the two tracks cannot pass Live E2E Exit Gate 1 before Milestone 2. Additionally, any new customer deployment needs repeatable first-run seeding and a backup/deploy skeleton from day one so resale never requires manual database scripts.

### العربية (AR)
أنجز **Dev Musab** شرائح الواجهة للمرحلة 1 (`01–05`) فوق محاكي (`MSW` + `m1-contract.json`)، بينما أتمت الخلفية التذكرة `01` (تأسيس حل `.NET 10` وعزل البيئة). ودون إكمال ترحيلات `SQL Server Code-First` ومعالجة الأخطاء العربية الموحدة وترويسات عدم التكرار ونقاط النهاية الحية المطابقة حرفياً لأسماء مخططات `@erp/sdk`، لن يتمكن المساران من اجتياز بوابة الخروج الحية للمرحلة 1 قبل بدء المرحلة 2. كما يحتاج أي تنصيب لعميل جديد إلى زرع أولي تلقائي وهيكل نشر ونسخ احتياطي منذ اليوم الأول لتجنب أي سكربتات SQL يدوية.

---

## Solution / الحل المقترح

### English (EN)
Stand up the minimal two-project `.NET 10` backend (plus xUnit test project) connected to a local SQL Server container, establish the 3NF-to-Code-First migration and idempotent first-run seeding workflow (`SystemSettings`, base **Units**, and idempotency tracking), wire the shared HTTP pipeline (OpenAPI, Scalar, Serilog, CORS, Arabic `ProblemDetails`, `BusinessClock` in `Asia/Amman`, and the shared write-header filter), deliver the locked Milestone 1 endpoints (`GET /api/settings/bootstrap`, `GET /api/units`, `POST /api/units`), and add the customer deployment and daily backup skeleton.

### العربية (AR)
تأسيس الخلفية البسيطة بمشروعَين على `.NET 10` (بالإضافة لمشروع اختبارات `xUnit`) متصلة بحاوية `SQL Server` محلية، وترسيخ منهجية تحويل تصميم 3NF إلى `Code-First Migrations` مع الزرع الأولي التلقائي (`SystemSettings`، الوحدات الأساسية، وسجل عدم التكرار)، وربط أنبوب الـ HTTP الموحد (`OpenAPI`، `Scalar`، `Serilog`، `CORS`، أخطاء `ProblemDetails` العربية، `BusinessClock` بتوقيت `Asia/Amman`، وفلتر ترويسات الكتابة الموحد)، وتسليم نقاط نهاية المرحلة 1 المقفلة (`GET /api/settings/bootstrap`، `GET /api/units`، `POST /api/units`)، مع إضافة هيكل النشر والنسخ الاحتياطي اليومي.

---

## User Stories / قصص المستخدمين

### English (EN)
1. As a backend developer (**Dev Bilal**), I want a clean `.NET 10` solution with strictly two application projects plus a test project and a local SQL Server container, so that the codebase stays simple and matches ADR-0003 from commit one.
2. As a backend developer (**Dev Bilal**), I want all schema changes managed exclusively through EF Core migrations derived from 3NF table designs, so that any empty database can be recreated repeatably without manual SQL.
3. As a product owner, I want a single `SystemSettings` table storing company name, currency, decimal places, **Workshop** and **Showroom** display labels, 24h **Back-Entry Window**, 7% **Waste Threshold**, and feature flags, so that zero customer-specific values are hardcoded.
4. As a backend developer (**Dev Bilal**), I want an idempotent first-run seeder that populates default `SystemSettings` and base measurement units on an empty database, so that restarting the API never creates duplicates.
5. As a frontend developer (**Dev Musab**), I want `GET /api/settings/bootstrap` on `http://localhost:5000` to return `SystemSettings` alongside `serverTimeUtc`, so that the tablet PWA configures branding and syncs `ServerClock` to `Asia/Amman` even if the device clock is wrong.
6. As a frontend developer (**Dev Musab**), I want `/openapi/v1.json` generated automatically from the live `.NET 10` endpoints, so that regenerating `@erp/sdk` catches contract mismatches at compile time.
7. As a user, I want every unexpected or business-rule failure to return a unified RFC 9457 `ProblemDetails` payload with a clear Arabic `detail`, a stable machine `extensions.code` (such as `DUPLICATE_NAME`), and validation `errors` on `400`, without leaking stack traces.
8. As a system architect, I want a single shared endpoint filter on all write endpoints that requires `Idempotency-Key` (GUID) and `X-Client-Created-At` (UTC ISO-8601) as HTTP headers and replays the original response on duplicate keys, so that retries, double-clicks, and future offline sync never create duplicate records.
9. As a **CFO** or **Assistant**, I want to list active measurement units via `GET /api/units` and create new units via `POST /api/units` with Arabic text normalization preventing duplicate names (such as `أ/إ/آ`, `ة/ه`, `ى/ي` variants), so that unit catalogs stay clean.
10. As a system operator, I want structured Serilog logging to console and rolling files, so that production issues can be diagnosed quickly.
11. As a product owner, I want a reusable customer deployment template (Docker Compose, Caddy SSL, Docker Secrets layout, and daily SQL + files backup script) scaffolded in Milestone 1, so that production deployment and backups are planned from the start.

### العربية (AR)
1. كمطور خلفية (**Dev Bilal**)، أريد حلاً نظيفاً على `.NET 10` بمشروعَين للتطبيق فقط بالإضافة لمشروع اختبارات وحاوية `SQL Server` محلية، لتبقى البنية بسيطة ومتوافقة مع ADR-0003 منذ أول كوميت.
2. كمطور خلفية (**Dev Bilal**)، أريد إدارة جميع تعديلات قاعدة البيانات حصراً عبر `EF Core Migrations` مبنية على تصميم 3NF، لإعادة إنشاء أي قاعدة فارغة بشكل متكرر دون SQL يدوي.
3. كمالك للمنتج، أريد جدول `SystemSettings` واحداً يحفظ اسم المنشأة، العملة، الخانات العشرية، مسميات **المشغل** و**المعرض**، **مهلة الإدخال الرجعي** (24 ساعة)، **الحد المسموح للهدر** (7%)، ومفاتيح الميزات، حتى لا تُثبت أي قيمة عميل داخل الكود.
4. كمطور خلفية (**Dev Bilal**)، أريد زارعاً أولياً آمناً للتكرار (Idempotent Seeder) يزرع إعدادات `SystemSettings` الافتراضية والوحدات الأساسية على قاعدة فارغة دون تكرار عند إعادة التشغيل.
5. كمطور واجهة (**Dev Musab**)، أريد أن تُرجع `GET /api/settings/bootstrap` على `http://localhost:5000` إعدادات `SystemSettings` مع `serverTimeUtc`، لضبط هوية التطبيق ومزامنة `ServerClock` بتوقيت `Asia/Amman` حتى عند انحراف ساعة الجهاز.
6. كمطور واجهة (**Dev Musab**)، أريد توليد `/openapi/v1.json` آلياً من نقاط نهاية `.NET 10`، ليكشف إعادة توليد `@erp/sdk` أي اختلاف في العقد وقت الترجمة.
7. كمستخدم، أريد أن تُرجع كل الأخطاء المتوقعة وغير المتوقعة صيغة `ProblemDetails` موحدة تحتوي رسالة عربية واضحة في `detail`، وكوداً ثابتاً في `extensions.code` (مثل `DUPLICATE_NAME`)، وقاموس `errors` عند `400` دون كشف أي تفاصيل داخلية.
8. كمعماري للنظام، أريد فلتر نقاط نهاية موحداً لكل عمليات الكتابة يفرض ترويستَي `Idempotency-Key` (GUID) و`X-Client-Created-At` (UTC ISO-8601) ويعيد الاستجابة الأصلية عند التكرار، لمنع التكرار الناتج عن النقر المزدوج أو الأوفلاين لاحقاً.
9. كـ **مدير مالي** أو **مساعد**، أريد عرض وحدات القياس عبر `GET /api/units` وإضافة وحدة جديدة عبر `POST /api/units` مع تطبيع النص العربي لمنع تكرار الأسماء المتشابهة، للحفاظ على نظافة الدليل.
10. كمشغّل للنظام، أريد تسجيلاً منظماً عبر `Serilog` في الكونسول والملفات، لتشخيص الأعطال بسرعة.
11. كمالك للمنتج، أريد تأسيس قالب نشر قابل للتكرار للعملاء (`Docker Compose`، `Caddy SSL`، هيكل `Docker Secrets`، وسكربت النسخ الاحتياطي اليومي للقاعدة والملفات) منذ المرحلة 1.

---

## Implementation Decisions / قرارات التنفيذ

### English (EN)
- **Project structure (ADR-0003):** Strictly two application projects (core vertical slices using EF Core `DbContext` directly + thin Minimal API HTTP layer) plus one xUnit test project. Zero forbidden abstractions (no Generic Repository/UoW, AutoMapper, MediatR, FluentValidation, Redis, Hangfire, or `TenantId`).
- **3NF schema for Milestone 1 (ADR-0002):** Three tables — `SystemSettings` (single configuration row), `Units` (with a unique index on `NormalizedName`), and `IdempotencyRecords` (with a unique index on `IdempotencyKey` storing status code, serialized response body, and `ClientCreatedAtUtc`).
- **Locked HTTP & OpenAPI contract (aligned byte-for-byte with Dev Musab's `@erp/sdk` & MSW):**
  - Local dev URL `http://localhost:5000`; OpenAPI JSON at `/openapi/v1.json`; Scalar UI enabled in Development; OpenAPI numeric properties (`int`, `byte`, `decimal`) configured to emit strict JSON `number`/`integer` types (never `number | string` unions).
  - Exact OpenAPI schema & operation IDs required by `@erp/sdk`: `SystemSettingsDto`, `BootstrapResponse`, `UnitDto`, `CreateUnitRequest`, and operation IDs `GetBootstrapSettings`, `ListUnits`, `CreateUnit`.
  - `GET /api/settings/bootstrap` (`GetBootstrapSettings`) → `BootstrapResponse` `{ settings: SystemSettingsDto { companyName, currencyCode, currencyDecimals, workshopLabel, showroomLabel, backEntryWindowHours, wasteThresholdPercent, featureFlags, logoUrl }, serverTimeUtc }` *(Note: `CompanyAddress` is stored in the `SystemSettings` SQL table from M1 for M2 settings edit & M5 `QuestPDF` headers, and omitted from M1 `SystemSettingsDto` to match `m1-contract.json` byte-for-byte)*.
  - `GET /api/units` (`ListUnits`) → `UnitDto[]` `{ id, name, symbol, isActive }` (seeding at least `كيلوغرام`/`كغ`, `غرام`/`غ`, `قطعة`/`قطعة`, `كرتونة`/`كرتونة`).
  - `POST /api/units` (`CreateUnit`) accepting `CreateUnitRequest` `{ name, symbol }` → `201 Created` returning `UnitDto`; duplicate normalized Arabic name returns `409 Conflict` with `code = "DUPLICATE_NAME"`.
- **Day-one write headers (ADR-0006):** `Idempotency-Key` (valid GUID via `Guid.TryParse`, supporting UUID v4 & v7) and `X-Client-Created-At` (valid UTC ISO-8601 timestamp) are enforced strictly as HTTP headers by a single shared endpoint filter, never duplicated in request body DTOs. Missing or malformed headers return `400 Bad Request` (`ProblemDetails` with `INVALID_IDEMPOTENCY_KEY` or `INVALID_CLIENT_TIMESTAMP`, matching MSW).
- **Unified error handling:** One global exception handler maps `BusinessRuleException` to `400`/`409` `ProblemDetails` with Arabic `detail` and `extensions.code`, validation failures to `400` with standard `.NET 10` `errors`, and unhandled exceptions to `500` logged via Serilog.
- **Time & Arabic normalization:** All timestamps stored in `UTC`; business dates and the 24h **Back-Entry Window** computed in `Asia/Amman` using injected `TimeProvider`. Arabic normalization folds `أ/إ/آ → ا`, `ة → ه`, `ى → ي`, strips diacritics, and trims/collapses whitespace.
- **Auth deferral:** Firebase JWT authentication and Live RBAC are intentionally deferred to Milestone 2; Milestone 1 endpoints run open in local development so both tracks can verify the OpenAPI and transport seam first.
- **Deployment & backup skeleton:** Customer deployment template uses Docker Compose (Caddy, API, SQL Server 2022 Express), `.env.example`, `secrets.example/` (real secrets never committed), and a daily backup script backing up both SQL Server `.bak` and the future invoice archive volume.

### العربية (AR)
- **بنية المشاريع (ADR-0003):** مشروعان فقط للتطبيق (شرائح رأسية تستخدم `DbContext` مباشرة + طبقة Minimal API خفيفة) ومشروع اختبارات `xUnit`. يُمنع إضافة أي تجريدات محظورة (`Generic Repository/UoW`، `AutoMapper`، `MediatR`، `FluentValidation`، `Redis`، `Hangfire`، أو `TenantId`).
- **مخطط 3NF للمرحلة 1 (ADR-0002):** ثلاثة جداول — `SystemSettings` (سجل إعدادات واحد)، `Units` (مع فهرس فريد على `NormalizedName`)، و`IdempotencyRecords` (مع فهرس فريد على `IdempotencyKey` يحفظ كود الحالة وجسم الاستجابة و`ClientCreatedAtUtc`).
- **عقد HTTP وOpenAPI المقفل (متطابق حرفياً مع `@erp/sdk` و`MSW` لدى Dev Musab):**
  - المنفذ المحلي `http://localhost:5000`؛ عقد OpenAPI على `/openapi/v1.json`؛ واجهة Scalar مفعّلة في التطوير؛ وضبط OpenAPI لإخراج الحقول الرقمية (`int`, `byte`, `decimal`) كـ `number`/`integer` صريح دون `number | string`.
  - الأسماء الحرفية للمخططات والعمليات المطلوبة في `@erp/sdk`: `SystemSettingsDto`، `BootstrapResponse`، `UnitDto`، `CreateUnitRequest`، والعمليات `GetBootstrapSettings`، `ListUnits`، `CreateUnit`.
  - `GET /api/settings/bootstrap` (`GetBootstrapSettings`) ← `BootstrapResponse` `{ settings: SystemSettingsDto { companyName, currencyCode, currencyDecimals, workshopLabel, showroomLabel, backEntryWindowHours, wasteThresholdPercent, featureFlags, logoUrl }, serverTimeUtc }` *(يُحفظ عمود `CompanyAddress` في جدول `SystemSettings` بالمرحلة 1 لإعدادات M2 وترويسة `QuestPDF` في M5، دون إضافته لـ `SystemSettingsDto` في M1 لمطابقة `m1-contract.json` حرفياً)*.
  - `GET /api/units` (`ListUnits`) ← مصفوفة `UnitDto` `{ id, name, symbol, isActive }` (مع زرع الوحدات الأساسية: `كيلوغرام`/`كغ`، `غرام`/`غ`، `قطعة`/`قطعة`، `كرتونة`/`كرتونة`).
  - `POST /api/units` (`CreateUnit`) يقبل `CreateUnitRequest` `{ name, symbol }` ← `201 Created` مع `UnitDto`؛ وتكرار الاسم العربي المطبّع يرجع `409 Conflict` مع `code = "DUPLICATE_NAME"`.
- **ترويسات الكتابة من اليوم الأول (ADR-0006):** تُفرض `Idempotency-Key` (GUID عبر `Guid.TryParse` لدعم UUID v4 وv7) و`X-Client-Created-At` (UTC ISO-8601) حصراً كـ HTTP Headers عبر فلتر واحد موحد دون تكرارها في جسم الطلب. نقصها أو خطؤها يرجع `400 Bad Request` بأكواد `INVALID_IDEMPOTENCY_KEY` أو `INVALID_CLIENT_TIMESTAMP` المطابقة لـ `MSW`.
- **معالجة الأخطاء الموحدة:** معالج أخطاء عام واحد يحوّل `BusinessRuleException` إلى `400`/`409` `ProblemDetails` بـ `detail` عربي و`extensions.code`، وأخطاء التحقق إلى `400` مع قاموس `errors` القياسي، والأخطاء غير المتوقعة إلى `500` مسجلة في `Serilog`.
- **الوقت وتطبيع النص العربي:** تخزين كل الأوقات بـ `UTC`؛ وحساب التواريخ التجارية ومهلة الـ 24 ساعة بتوقيت `Asia/Amman` عبر `TimeProvider` محقون. التطبيع العربي يحوّل `أ/إ/آ → ا`، `ة → ه`، `ى → ي`، ويزيل التشكيل والمسافات الزائدة.
- **تأجيل المصادقة:** مصادقة Firebase JWT والصلاحيات الحية مؤجلة عمداً للمرحلة 2 لتسريع تثبيت عقد OpenAPI والاتصال أولاً.
- **هيكل النشر والنسخ الاحتياطي:** قالب نشر جاهز للعملاء (`Docker Compose`، `Caddy`، `SQL Server 2022 Express`، `.env.example`، `secrets.example/` بلا أسرار في Git) مع سكربت نسخ احتياطي يومي لقاعدة البيانات والملفات.

---

## Testing Decisions / قرارات الاختبار

### English (EN)
- **What makes a good test:** Assert observable external behavior (HTTP status codes, JSON shapes, Arabic `ProblemDetails`, database state after commit, normalized strings, business dates) rather than internal helper calls or private implementation details.
- **Seam 1 — Pure Logic Seam (xUnit Unit Tests):** Direct tests without HTTP or SQL Server covering `BusinessClock` (`Asia/Amman` business-date conversion and 24h **Back-Entry Window** boundaries with an injected fake `TimeProvider`) and Arabic text normalization (`أ/إ/آ`, `ة/ه`, `ى/ي`, diacritics, whitespace).
- **Seam 2 — HTTP / OpenAPI Integration Seam (xUnit + `WebApplicationFactory`):** High-level API boundary tests verifying `/openapi/v1.json` availability, `GET /api/settings/bootstrap` seeded payload + `serverTimeUtc`, `GET /api/units` seeded list, `POST /api/units` creation (`201`), duplicate normalized Arabic name (`409` `DUPLICATE_NAME`), invalid input (`400` with `errors`), missing/invalid write headers (`400`), and duplicate `Idempotency-Key` replay returning the original `201` without inserting a second row.
- **Prior art:** Greenfield backend; these two seams establish the testing template for all subsequent milestones.

### العربية (AR)
- **معيار الاختبار الجيد:** التحقق من السلوك الخارجي الملموس (أكواد HTTP، شكل JSON، رسائل `ProblemDetails` العربية، حالة قاعدة البيانات، النصوص المطبّعة، والتواريخ التجارية) وليس تفاصيل التنفيذ الداخلية.
- **المفصل 1 — منطق العمل الصافي (xUnit Unit Tests):** اختبارات مباشرة دون HTTP أو SQL Server تغطي `BusinessClock` (التاريخ التجاري وحدود الـ 24 ساعة بتوقيت `Asia/Amman` عبر `TimeProvider` وهمي) ومطبّع النص العربي (`أ/إ/آ`، `ة/ه`، `ى/ي`، التشكيل، والمسافات).
- **المفصل 2 — عقد HTTP / OpenAPI (xUnit + `WebApplicationFactory`):** اختبارات على أعلى حد للـ API تتحقق من توفر `/openapi/v1.json`، واستجابة `GET /api/settings/bootstrap`، وقائمة `GET /api/units`، وإنشاء `POST /api/units` (`201`)، ورفض التكرار العربي المطبّع (`409` `DUPLICATE_NAME`)، وأخطاء المدخلات والترويسات (`400`)، وإرجاع الاستجابة الأصلية عند تكرار `Idempotency-Key` دون إدراج صف ثانٍ.
- **الوضع السابق:** خلفية جديدة؛ يؤسس هذان المفصلان نمط الاختبار القياسي لباقي المراحل.

---

## Out of Scope / خارج النطاق

### English (EN)
- Firebase JWT authentication, `FirebaseAdmin`, user allowlist, Live RBAC, price masking, **Approval Requests**, **Audit Log**, and **Period Close** (Milestone 2).
- Dynamic **Workshops** and **Showrooms** management (Milestone 2).
- **Items**, **Purchase Invoices**, **Stock Movements**, and **WAC** (Milestone 3).
- SignalR real-time hub (notifications start with polling in Milestone 2).
- Live Contabo VPS deployment (first production deploy happens at Milestone 4 MVP).

### العربية (AR)
- مصادقة `Firebase JWT`، و`FirebaseAdmin`، وقائمة المستخدمين، والصلاحيات الحية، وحجب الأسعار، و**طلبات الموافقة**، و**سجل التدقيق**، و**إقفال الفترة** (المرحلة 2).
- إدارة **المشاغل** و**المعارض** الديناميكية (المرحلة 2).
- **الأصناف** و**فواتير الشراء** و**سجل الحركات المخزنية** و**WAC** (المرحلة 3).
- `SignalR` الفوري (تبدأ الإشعارات بالتحديث الدوري في المرحلة 2).
- النشر الفعلي على Contabo VPS (يتم عند اكتمال الـ MVP في المرحلة 4).

---

## Further Notes / ملاحظات إضافية

### English (EN)
- **Live integration target:** Milestone 1 finishes when Dev Bilal's local `Erp.Api` on `http://localhost:5000` satisfies Dev Musab's Ticket `06` (`pnpm gen:api` + `VITE_USE_MOCKS=false` + Playwright RTL tablet smoke test).
- **Tickets:** Numbered vertical-slice tickets `01–06` live under [`./issues/`](./issues/) (`01` done; `02–06` in queue).

### العربية (AR)
- **هدف التكامل الحي:** تكتمل المرحلة 1 عندما يجتاز `Erp.Api` المحلي على `http://localhost:5000` تذكرة Dev Musab رقم `06` (`pnpm gen:api` + `VITE_USE_MOCKS=false` + اختبار `Playwright` على التابلت العربي).
- **التذاكر:** التذاكر الرأسية المرقّمة `01–06` منشورة تحت [`./issues/`](./issues/) (`01` منجزة؛ `02–06` قيد التنفيذ تباعاً).
