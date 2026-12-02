# Unified Delivery Roadmap, API Contracts & E2E Exit Gates (Milestones 1–7)
# خارطة التسليم الموحدة وعقود الـ API وبوابات اختبار End-to-End (المراحل 1–7)

> **Role of this document (EN):** **Single canonical delivery roadmap** linking **Dev Bilal** (Backend, Database, DevOps & Deterministic Core) and **Dev Musab** (Frontend, `@erp/sdk` & End-to-End AI Agent) across Milestones 1–7 (mapping 1-to-1 to [`PRD.md`](../../PRD.md) Phases 0–6). **Hard rule:** Never leave Milestone `N` or start Milestone `N+1` until Milestone `N` passes its full live **End-to-End Exit Gate** (real `.NET 10` API + SQL Server + `@erp/sdk` + `qasr-pwa` with `VITE_USE_MOCKS=false`).
> - **Requirements:** [`PRD.md`](../../PRD.md) · **3NF Schema:** [`database-schema-3nf.md`](./database-schema-3nf.md) · **Blueprints:** [`backend-blueprint.md`](./backend-blueprint.md), [`frontend-blueprint.md`](./frontend-blueprint.md) · **Screens:** [`screen-map.md`](./screen-map.md) · **Terms:** [`GLOSSARY.md`](../../GLOSSARY.md)
>
> **دور هذه الوثيقة (AR):** **خارطة الطريق التنفيذية الوحيدة المعتمدة** التي تربط مسار **Dev Bilal** (الخلفية وقاعدة البيانات والنشر والمعالجات الحتمية) بمسار **Dev Musab** (الواجهة الأمامية و`@erp/sdk` وبناء الوكيل الذكي بالكامل) عبر المراحل 1–7 (المقابلة للمراحل `0–6` في [`PRD.md`](../../PRD.md)). **قاعدة صارمة:** يُمنع الخروج من المرحلة `N` أو الانتقال للمرحلة `N+1` قبل اجتياز **بوابة الاختبار الشامل الحية (`End-to-End Exit Gate`)** على النظام الحي (`Erp.Api` + `SQL Server` + `@erp/sdk` + `qasr-pwa` مع `VITE_USE_MOCKS=false`).
> - **المتطلبات:** [`PRD.md`](../../PRD.md) · **مخطط 3NF:** [`database-schema-3nf.md`](./database-schema-3nf.md) · **المخططات الهندسية:** [`backend-blueprint.md`](./backend-blueprint.md)، [`frontend-blueprint.md`](./frontend-blueprint.md) · **خريطة الشاشات:** [`screen-map.md`](./screen-map.md) · **المصطلحات:** [`GLOSSARY.md`](../../GLOSSARY.md)

---

## 1. Status & Scope Matrix / مصفوفة الحالة والنطاق

```mermaid
flowchart TD
    M1["Milestone 1: Foundation, Migrations, SDK & Units"] --> G1{"E2E Gate 1 Pass?"}
    G1 -- "Yes" --> M2["Milestone 2: Google Auth, Live RBAC & Governance"]
    M2 --> G2{"E2E Gate 2 Pass?"}
    G2 -- "Yes" --> M3["Milestone 3: Main Warehouse, Stock Ledger & WAC"]
    M3 --> G3{"E2E Gate 3 Pass?"}
    G3 -- "Yes" --> M4["Milestone 4 (MVP): Workshops, Recipes, Trays & 7% Rule"]
    M4 --> G4{"E2E Gate 4 Pass? (VPS Launch)"}
    G4 -- "Yes" --> M5["Milestone 5: Profit L1/L2, Forecasts & QuestPDF"]
    M5 --> G5{"E2E Gate 5 Pass?"}
    G5 -- "Yes" --> M6["Milestone 6: AI Agent & Split-Screen Invoice Studio"]
    M6 --> G6{"E2E Gate 6 Pass?"}
    G6 -- "Yes" --> M7["Milestone 7: Offline Sync & Resale Packaging"]
    M7 --> G7{"E2E Gate 7 Pass? (Product Ready)"}
```

### English (EN)

| Milestone | Status | MVP | 3NF Tables (`database-schema-3nf.md`) | UI Kit Growth (`src/ui/`) | Core Scope |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Milestone 1** | `in-progress` *(BE 01 done; FE 01–05 done)* | Yes | `SystemSettings`, `Units`, `IdempotencyRecords` | 8 primitives, `PageShell`, `DataView`, `ErpDataTable`, `FormField`, `<Money />`, `<Quantity />`, `/dev/ui-kit` | `.NET 10` + SQL Docker, `@erp/sdk` transport & `ServerClock`, RTL `AppShell`, `Units`, deploy/backup skeleton |
| **Milestone 2** | `not-started` *(blocked-by: Gate 1)* | Yes | `Users`, `Roles`, `Permissions`, `RolePermissions`, `UserPermissionOverrides`, `Places`, `ApprovalRequests`, `Notifications`, `PeriodCloses`, `AuditLogs` | `ConfirmOrApproveDialog`, `<PriceColumnGuard>`, 24h window banner | Firebase Google Auth, Live RBAC, server price masking, dynamic `Places`, 24h rule, **Locked Documents**, **Period Close**, **Audit Log** |
| **Milestone 3** | `not-started` *(blocked-by: Gate 2)* | Yes | `ItemCategories`, `Items`, `ItemPurchaseUnits`, `Suppliers`, `PurchaseInvoices` (`rowversion`), `PurchaseInvoiceLines`, `StockIssues`, `StockIssueLines`, `StockMovements`, `WarehouseStockCounts` | `DocumentFormLayout` (line arrays + Local Draft Auto-Save), `ItemCombobox` | ~325 **Items** + Excel import, **Purchase Invoices** + **Bonus Quantity** + file archive, `StockMovements` ledger + chronological **WAC**, **Issues**, reconciliations & `.xlsx` exports |
| **Milestone 4** | `not-started` *(blocked-by: Gate 3)* | **Yes (MVP & VPS Launch)** | `TrayTypes`, `Recipes` (`rowversion`), `RecipeLines`, `ProductionBatches`, `WorkshopCustodyBalances`, `WorkshopWasteEntries`, `WorkshopStockCounts`, `ShowroomReceipts`, `TrayMovements` | `TareCalculator`, 7% deviation gauge | Effective-dated flattened **Recipes**, touch production, **Workshop Custody**, **Waste** approval, random **Stock Count** + **7% Rule** + **Reconciliation Entry**, **Showroom** receipts & **Tray Custody**, Contabo VPS deploy |
| **Milestone 5** | `not-started` *(blocked-by: Gate 4)* | Post-MVP | `MonthlyExpenses`, `ManualProductCosts`, `HistoricalSalesReferences` | KPI summary cards, What-If controls, PDF download helper | **Manual Cost** full override, **Profit Level 1 & 2** (no double-counting), isolated historical sales, seasonal forecasts/What-If, branded RTL `QuestPDF` reports |
| **Milestone 6** | `not-started` *(blocked-by: Gate 5)* | Post-MVP | `AiWalletSettings`, `AiUsageLogs`, `AiWriteProposals` | `AiAssistantDrawer`, `WalletBar`, `ProposalDiffCard`, Split-Screen `InvoiceStudio` | Encrypted Gemini key + local token-budget ledger, RBAC/price-masked deterministic handlers, end-to-end **AI Agent** (Batch 1 read-only → Batch 2 `proposalToken` writes + isolated 2-step Invoice OCR) |
| **Milestone 7** | `not-started` *(blocked-by: Gate 6)* | Post-MVP | *(Verify indexes & retention)* | Top Offline Sync & Quarantine Bar | `@erp/sdk/offline` per-UID `Dexie.js` outbox, offline sync rules (`202` late-entry + offline-only negative **Issue** exception), `apps/demo-resale-ui` & 2nd-customer DR drill |

### العربية (AR)

| المرحلة | الحالة | MVP | جداول الـ 3NF (`database-schema-3nf.md`) | القوالب المضافة (`src/ui/`) | النطاق الأساسي |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **المرحلة 1** | `قيد التنفيذ` *(BE 01 منجزة؛ FE 01–05 منجزة)* | نعم | `SystemSettings`، `Units`، `IdempotencyRecords` | 8 لبنات، `PageShell`، `DataView`، `ErpDataTable`، `FormField`، `<Money />`، `<Quantity />`، `/dev/ui-kit` | حل `.NET 10` وحاوية SQL، أنبوب `@erp/sdk` و`ServerClock`، هيكل `AppShell`، شريحة `Units`، وهيكل النشر والنسخ الاحتياطي |
| **المرحلة 2** | `لم تبدأ` *(معلقة على بوابة 1)* | نعم | `Users`، `Roles`، `Permissions`، `RolePermissions`، `UserPermissionOverrides`، `Places`، `ApprovalRequests`، `Notifications`، `PeriodCloses`، `AuditLogs` | `ConfirmOrApproveDialog`، `<PriceColumnGuard>`، شريط مهلة 24 ساعة | مصادقة Google عبر Firebase، الصلاحيات الحية، حجب الأسعار، الكيانات الديناميكية، مهلة 24 ساعة، المستندات المقفلة، إقفال الفترة، وسجل التدقيق |
| **المرحلة 3** | `لم تبدأ` *(معلقة على بوابة 2)* | نعم | `ItemCategories`، `Items`، `ItemPurchaseUnits`، `Suppliers`، `PurchaseInvoices` (`rowversion`)، `PurchaseInvoiceLines`، `StockIssues`، `StockIssueLines`، `StockMovements`، `WarehouseStockCounts` | `DocumentFormLayout` (سطور ديناميكية + مسودة تلقائية)، `ItemCombobox` | ~325 صنفاً واستيراد إكسل، فواتير الشراء + البونص + أرشفة الملفات، سجل الحركات و`WAC` التسلسلي، الصرف، الجرد وتصدير `.xlsx` |
| **المرحلة 4** | `لم تبدأ` *(معلقة على بوابة 3)* | **نعم (اكتمال الـ MVP وإطلاق السيرفر)** | `TrayTypes`، `Recipes` (`rowversion`)، `RecipeLines`، `ProductionBatches`، `WorkshopCustodyBalances`، `WorkshopWasteEntries`، `WorkshopStockCounts`، `ShowroomReceipts`، `TrayMovements` | `TareCalculator`، مؤشر انحراف 7% | الوصفات المؤرخة المفككة، الإنتاج اللمسي، ذمة المشغل، اعتماد التالف، الجرد العشوائي بقاعدة 7% وقيد التسوية، استلام المعارض وعهدة الصواني، والإطلاق على Contabo VPS |
| **المرحلة 5** | `لم تبدأ` *(معلقة على بوابة 4)* | بعد الـ MVP | `MonthlyExpenses`، `ManualProductCosts`، `HistoricalSalesReferences` | بطاقات KPI، محاكي `What-If`، وتنزيل PDF | التكلفة اليدوية البديلة، الربحية (المستوى 1 و2 دون تكرار)، المبيعات التاريخية المعزولة، التوقعات، وتقارير `QuestPDF` العربية |
| **المرحلة 6** | `لم تبدأ` *(معلقة على بوابة 5)* | بعد الـ MVP | `AiWalletSettings`، `AiUsageLogs`، `AiWriteProposals` | `AiAssistantDrawer`، `WalletBar`، `ProposalDiffCard`، واستوديو الفواتير المقسوم | تشفير مفتاح Gemini وسقف الميزانية المحلي، المعالجات الحتمية، وبناء **الوكيل الذكي** بالكامل (القراءة ← الكتابة بـ `proposalToken` + قارئ الفواتير المعزول بخطوتين) |
| **المرحلة 7** | `لم تبدأ` *(معلقة على بوابة 6)* | بعد الـ MVP | *(مراجعة الفهارس والاستبقاء)* | شريط حالة الأوفلاين والمرفوضات | طابور `Dexie.js` المعزول بالمستخدم، قواعد مزامنة الأوفلاين (`202` للمتأخر واستثناء السالب أوفلاين فقط)، وواجهة `apps/demo-resale-ui` وتجربة الاستعادة |

---

## 2. Universal Milestone Cadence & Testing Seams / إيقاع العمل الموحد ومفاصل الاختبار

### English (EN)
Every milestone executes in **3 strict stages**:
1. **3NF & Contract Sync (Day 1):** Document the milestone's new 3NF tables in [`database-schema-3nf.md`](./database-schema-3nf.md) (ADR-0002), and lock exact routes, DTO schema names, `operationId`s, permission keys, and `ProblemDetails` `code` strings.
2. **Parallel Build & Four Test Seams:**
   - **Seam 1 — Pure Domain Math (`Erp.Tests` xUnit):** Direct unit tests without HTTP/DB covering `BusinessClock` (`Asia/Amman` & 24h window), `ArabicNormalizer`, `WacCalculator` (unit conversion, bonus dilution, chronological replay, historical negative-stock check), `TareWeightCalculator`, `WorkshopDeviationCalculator` (7% rule), and Profit Level 1/2 override & anti-double-counting math.
   - **Seam 2 — HTTP / OpenAPI Contract (`Erp.Tests` `WebApplicationFactory` + `@erp/sdk` Vitest):** Verifies `401` JWT rejection, `403` live RBAC immediate cache eviction, server-side price masking (`null` when `!canViewPrices`), `Idempotency-Key` & `X-Client-Created-At` header validation + duplicate replay, `rowversion` `409` conflicts, and Arabic RFC 9457 `ProblemDetails`.
   - **Seam 3 — AI Agent Tool Boundary (Milestone 6):** Proves every AI tool enforces live RBAC and price masking before data reaches Gemini, Batch 2 mutations require a valid single-use `proposalToken` logged to `AuditLog`, and invoice OCR registers zero write tools.
   - **Seam 4 — Tablet RTL UI (`Playwright` `1024×768` & `800×1280`):** Built in parallel against MSW (`VITE_USE_MOCKS=true`), then verified live against `Erp.Api` (`VITE_USE_MOCKS=false`).
3. **Mandatory Live E2E Exit Gate (Before opening `Milestone N+1`):**
   - [ ] **Clean DB & Migrations:** EF Core migrations + `DefaultDataSeeder` apply cleanly from scratch on an empty SQL Server container.
   - [ ] **Zero Contract Drift:** `pnpm gen:api` regenerates `@erp/sdk` from live `http://localhost:5000/openapi/v1.json` with zero TypeScript errors (numeric fields emitted as strict JSON `number`/`integer`, never `number | string`).
   - [ ] **Automated Suites Green:** `dotnet test` + `pnpm typecheck` + `pnpm lint` + `pnpm knip` + `pnpm test` all pass.
   - [ ] **Live Tablet RTL E2E:** With `VITE_USE_MOCKS=false`, every milestone E2E scenario below passes on both Arabic RTL tablet viewports.
   - [ ] **Status Update:** Mark the milestone `done` in this file (`docs/architecture/unified-roadmap.md`) and `AGENTS.md` before starting `Milestone N+1`.

### العربية (AR)
تُنفَّذ كل مرحلة ضمن **3 خطوات صارمة**:
1. **تصميم 3NF ومزامنة العقد (اليوم الأول):** توثيق جداول المرحلة الجديدة بصيغة 3NF في [`database-schema-3nf.md`](./database-schema-3nf.md) (ADR-0002)، وتثبيت المسارات الحرفية وأسماء الـ DTOs والـ `operationId` ومفاتيح الصلاحيات وأكواد `ProblemDetails`.
2. **البناء المتوازي ومفاصل الاختبار الأربعة:**
   - **المفصل 1 — منطق المعادلات الصافي (`Erp.Tests` xUnit):** اختبارات وحدة بلا HTTP أو قاعدة بيانات تغطي `BusinessClock` (`Asia/Amman` ومهلة 24 ساعة)، `ArabicNormalizer`، `WacCalculator`، `TareWeightCalculator`، `WorkshopDeviationCalculator` (قاعدة 7%)، وحسابات الربحية المستوى 1 و2.
   - **المفصل 2 — عقد HTTP / OpenAPI (`WebApplicationFactory` + `@erp/sdk` Vitest):** يتحقق من رفض `401`، وسريان سحب الصلاحيات فوراً (`403`)، وحجب الأسعار على الخادم (`null`)، وفحص ترويستَي `Idempotency-Key` و`X-Client-Created-At` وإعادة الاستجابة عند التكرار، وتعارض `rowversion` (`409`)، وأخطاء `ProblemDetails` العربية.
   - **المفصل 3 — حدود أدوات الوكيل الذكي (المرحلة 6):** يثبت فرض الصلاحيات وحجب الأسعار قبل إرجاع البيانات لـ Gemini، واشتراط `proposalToken` أحادي الاستخدام موثّق في `AuditLog` لأي كتابة، وعزل قارئ الفواتير بصفر أدوات كتابة.
   - **المفصل 4 — واجهة التابلت العربية (`Playwright` بقياسَي `1024×768` و`800×1280`):** تُبنى بالتوازي فوق `MSW` ثم تُفحص حية أمام `Erp.Api` (`VITE_USE_MOCKS=false`).
3. **بوابة الخروج الحية الإلزامية (قبل فتح المرحلة التالية):**
   - [ ] **قاعدة نظيفة والـ Migrations:** نجاح تطبيق الـ Migrations و`DefaultDataSeeder` على حاوية SQL Server فارغة تماماً.
   - [ ] **صفر انحراف في العقد:** نجاح `pnpm gen:api` من `http://localhost:5000/openapi/v1.json` الحي بصفر أخطاء TypeScript (إخراج الأرقام كـ `number`/`integer` صريح).
   - [ ] **اخضرار الاختبارات والفحوصات:** نجاح `dotnet test` و`pnpm typecheck` و`pnpm lint` و`pnpm knip` و`pnpm test`.
   - [ ] **اختبار التابلت الحي:** نجاح جميع سيناريوهات المرحلة أدناه مع `VITE_USE_MOCKS=false` بالوضعين العرضي والطولي.
   - [ ] **تحديث الحالة:** تحديث حالة المرحلة إلى `done` في هذا الملف (`unified-roadmap.md`) وفي `AGENTS.md` قبل بدء المرحلة التالية.

---

## 3. Milestone-by-Milestone Deliverables, API Contracts & Exit Gates
## 3. تفصيل المخرجات وعقود الـ API وبوابات الخروج لكل مرحلة

---

### Milestone 1 — Foundation, SDK Contract & Units (`in-progress`)
### المرحلة 1 — التأسيس، عقد الـ SDK، ووحدات القياس (`قيد التنفيذ`)

#### English (EN)
- **Dev Bilal delivers (`.scratch/milestone-1-backend/`):** `.NET 10` solution (`Erp.Core`, `Erp.Api`, `Erp.Tests`), isolation (`global.json`, `Directory.Packages.props`, local `dotnet-ef`, `docker-compose.dev.yml`), `SystemSettings` / `Units` / `IdempotencyRecords` 3NF migrations + customer-agnostic `DefaultDataSeeder` (4 base Arabic units + `{ trayCustody: true, aiAgent: false, offline: false }`), `BusinessClock` (`Asia/Amman`), `ArabicNormalizer`, `GlobalExceptionHandler` (RFC 9457 `ProblemDetails`), shared write-header `IdempotencyFilter`, and `deploy/customer-template/` + `deploy/backup/backup.sh` skeleton.
- **Dev Musab delivers (`.scratch/milestone-1-frontend/` — `01–05` done):** Two-package `pnpm` workspace (`@erp/sdk` + `apps/qasr-pwa`), ESLint/Knip ADR guardrails, typed transport (`Idempotency-Key` & `X-Client-Created-At` headers, `ServerClock`, `normalizeArabic`, `ProblemDetails` mapper), 8 primitives + 4 patterns + `<Money />` / `<Quantity />` + `/dev/ui-kit` (`unslop`), Adaptive RTL `AppShell`, and `/settings/units` (`/admin/units` redirect) with `TanStack Form` + `Zod` + Playwright RTL E2E.
- **Locked API Contract (`http://localhost:5000` · `/openapi/v1.json`):**
  - Global write headers: `Idempotency-Key` (GUID → `400 INVALID_IDEMPOTENCY_KEY`; cross-route reuse → `409 IDEMPOTENCY_KEY_CONFLICT`) + `X-Client-Created-At` (UTC ISO-8601 → `400 INVALID_CLIENT_TIMESTAMP`).
  - `GET /api/settings/bootstrap` (`GetBootstrapSettings`) → `BootstrapResponse { settings: SystemSettingsDto, serverTimeUtc }` *(Note: SQL column `CompanyAddress` is created in M1 for M2 settings & M5 `QuestPDF`, while M1 `SystemSettingsDto` keeps the exact 9 locked fields in `m1-contract.json`)*.
  - `GET /api/units` (`ListUnits`) → `UnitDto[]` (`id`, `name`, `symbol`, `isActive`).
  - `POST /api/units` (`CreateUnit`, body `CreateUnitRequest { name, symbol }`) → `201 Created` `UnitDto` (`400 VALIDATION_ERROR` with `errors`; normalized duplicate → `409 DUPLICATE_NAME`).
- **E2E Exit Gate 1 (Must Pass Live Before M2):**
  1. Empty SQL Server boots via migrations + seeder; `qasr-pwa` (`VITE_USE_MOCKS=false`) loads company name, currency decimals, and labels dynamically from `GET /api/settings/bootstrap`.
  2. Creating a unit on the tablet sends `Idempotency-Key` & `X-Client-Created-At` headers, persists in SQL Server, and survives full page reload.
  3. Submitting a duplicate Arabic-normalized unit name (e.g. `أوقية` vs `اوقيه`) surfaces Arabic `ProblemDetails` (`DUPLICATE_NAME`) cleanly in the UI.
  4. Replaying the same `Idempotency-Key` returns the original `201` without inserting a second database row.

#### العربية (AR)
- **يسلّم Dev Bilal (`.scratch/milestone-1-backend/`):** حل `.NET 10` (`Erp.Core`, `Erp.Api`, `Erp.Tests`)، ملفات العزل وحاوية SQL Server، ترحيلات `SystemSettings` و`Units` و`IdempotencyRecords` مع الزرع الأولي المحايد للعميل (4 وحدات أساسية ومفاتيح الميزات)، `BusinessClock` (`Asia/Amman`)، `ArabicNormalizer`، `GlobalExceptionHandler`، فلتر الترويسات الموحد، وهيكل `deploy/customer-template/` و`backup.sh`.
- **يسلّم Dev Musab (`.scratch/milestone-1-frontend/` — `01–05` منجزة):** مساحة `pnpm` (`@erp/sdk` + `qasr-pwa`)، حراس `ESLint/Knip`، أنبوب النقل و`ServerClock` و`normalizeArabic`، القالب البصري المقفل و`/dev/ui-kit`، هيكل `AppShell` المتكيف، وشاشة `/settings/units` مع اختبارات `Playwright`.
- **عقد الـ API المقفل (`http://localhost:5000` · `/openapi/v1.json`):**
  - ترويسات الكتابة: `Idempotency-Key` (`400 INVALID_IDEMPOTENCY_KEY` أو `409 IDEMPOTENCY_KEY_CONFLICT`) و`X-Client-Created-At` (`400 INVALID_CLIENT_TIMESTAMP`).
  - `GET /api/settings/bootstrap` (`GetBootstrapSettings`) ← `BootstrapResponse { settings: SystemSettingsDto, serverTimeUtc }` *(يُنشأ عمود `CompanyAddress` في القاعدة بالمرحلة 1 لاستخدامه في إعدادات M2 وترويسة `QuestPDF` في M5، مع إبقاء حقول `SystemSettingsDto` التسعة مطابقة لـ `m1-contract.json`)*.
  - `GET /api/units` (`ListUnits`) ← `UnitDto[]` · `POST /api/units` (`CreateUnit`، سجل `CreateUnitRequest`) ← `201` (`400 VALIDATION_ERROR`؛ التكرار المطبّع ← `409 DUPLICATE_NAME`).
- **بوابة E2E للمرحلة 1 (شرط الانتقال للمرحلة 2):**
  1. إقلاع SQL Server فارغة بالـ Migrations والزرع، وتحميل `qasr-pwa` (`VITE_USE_MOCKS=false`) للإعدادات والمسميات ديناميكياً من `bootstrap`.
  2. إضافة وحدة قياس من التابلت بالترويسات الموحدة وحفظها في SQL Server وبقاؤها بعد تحديث الصفحة.
  3. رفض الاسم العربي المكرر بعد التطبيع بإظهار `DUPLICATE_NAME` بوضوح في الواجهة.
  4. إعادة إرسال نفس `Idempotency-Key` ترجع نفس الـ `201` دون إدراج صف ثانٍ.

---

### Milestone 2 — Google Auth, Live RBAC & Governance (`blocked-by: Gate 1`)
### المرحلة 2 — الدخول الموحد بـ Google، الصلاحيات الحية، والحوكمة (`معلقة على بوابة 1`)

#### English (EN)
- **Dev Bilal delivers:** 3NF migrations (`Users`, `Roles`, `Permissions`, `RolePermissions`, `UserPermissionOverrides`, `Places`, `ApprovalRequests`, `Notifications`, `PeriodCloses`, `AuditLogs`), Firebase JWT validation + `FirebaseAdmin` allowlist (via Docker Secrets), `PermissionService` (`IMemoryCache` + instant eviction on role/override/status change), `.RequirePermission(...)` filter + server-side price masking (`canViewPrices`), `GovernanceGuard` (**Period Close** `409 PERIOD_CLOSED`, 24h **Back-Entry Window** `202 LATE_ENTRY_PENDING` → **Approval Request**, **Locked Documents**), and automatic `AuditLog` in `SaveChangesAsync`.
- **Dev Musab delivers:** `@erp/sdk` Firebase `GoogleAuthProvider` (popup + PWA redirect fallback + single-flight token refresh + `403` permission cache eviction), new patterns (`ConfirmOrApproveDialog` with mandatory reason & Before/After diff, `<PriceColumnGuard>`, 24h warning banner), and screens: `/login`, `/unauthorized`, `/dashboard`, `/approvals`, `/notifications` (~30s polling), `/admin/settings`, `/admin/places`, `/admin/users`, `/admin/period-close`, `/admin/audit-log`.
- **API Contract Seam:**
  - `GET /api/me` → `{ userId, email, displayName, role, permissions: string[], canViewPrices: boolean }` (`403 USER_NOT_INVITED` | `USER_DISABLED`).
  - `PUT /api/settings` · `GET/POST/PATCH /api/places` (`MainWarehouse | Workshop | Showroom`) · `GET/POST/PATCH /api/users`.
  - `GET /api/approvals` + `POST /api/approvals/{id}/approve` & `POST /api/approvals/{id}/reject`.
  - `GET /api/notifications` + `POST /api/notifications/{id}/read` · `GET/POST /api/period-closes` · `GET /api/audit-logs`.
- **E2E Exit Gate 2 (Must Pass Live Before M3):**
  1. Uninvited Gmail receives `403 USER_NOT_INVITED` and lands on `/unauthorized`; CFO adds Gmail → user logs in cleanly.
  2. CFO revokes a permission from an active **Assistant** → the very next request fails immediately with `403` (zero JWT-expiry wait) and UI evicts cached permissions.
  3. Entry older than 24h (server `Asia/Amman` time) routes to **Approval Requests** (`202`); CFO approves/rejects with reason → **Assistant** sees outcome in `/notifications` and Before/After appears in `/admin/audit-log`.
  4. CFO executes monthly **Period Close** → any write inside the closed month returns `409 PERIOD_CLOSED` (irreversible).

#### العربية (AR)
- **يسلّم Dev Bilal:** ترحيلات الحوكمة (`Users`, `Roles`, `Permissions`, `RolePermissions`, `UserPermissionOverrides`, `Places`, `ApprovalRequests`, `Notifications`, `PeriodCloses`, `AuditLogs`)، مصادقة Firebase JWT و`FirebaseAdmin`، الصلاحيات الحية عبر `IMemoryCache` مع الإبطال الفوري، حجب الأسعار على الخادم (`canViewPrices`)، `GovernanceGuard` (`409 PERIOD_CLOSED`، ومهلة 24 ساعة `202 LATE_ENTRY_PENDING`، والمستندات المقفلة)، وكتابة `AuditLog` تلقائياً.
- **يسلّم Dev Musab:** مصادقة Google في `@erp/sdk` وتجديد التوكن وإبطال الصلاحيات عند `403`، قوالب `ConfirmOrApproveDialog` و`<PriceColumnGuard>` وشريط الـ 24 ساعة، وشاشات `/login` و`/unauthorized` و`/dashboard` و`/approvals` و`/notifications` (كل ~30ث) و`/admin/*`.
- **عقد الـ API المشترك:**
  - `GET /api/me` (`permissions[]`, `canViewPrices`؛ ويرجع `403 USER_NOT_INVITED` أو `USER_DISABLED`) · `PUT /api/settings`.
  - `GET/POST/PATCH /api/places` · `GET/POST/PATCH /api/users` · `GET /api/approvals` + `approve|reject` · `GET /api/notifications` + `read` · `GET/POST /api/period-closes` · `GET /api/audit-logs`.
- **بوابة E2E للمرحلة 2 (شرط الانتقال للمرحلة 3):**
  1. حساب Gmail غير مدعو يتلقى `403 USER_NOT_INVITED` ويوجّه لـ `/unauthorized`؛ يضيفه المدير المالي ← يدخل بنجاح.
  2. سحب صلاحية من **مساعد** نشط يسري في الطلب التالي مباشرة بـ `403` دون انتظار انتهاء التوكن.
  3. أي حركة أقدم من 24 ساعة تتحول لـ **طلب موافقة** (`202`) وتظهر نتيجتها في الإشعارات ولقطات قبل/بعد في سجل التدقيق.
  4. تنفيذ **إقفال الفترة** الشهري يمنع نهائياً أي كتابة داخل الشهر المقفل (`409 PERIOD_CLOSED`).

---

### Milestone 3 — Main Warehouse, Stock Movements & WAC (`blocked-by: Gate 2`)
### المرحلة 3 — المخزن الرئيسي، سجل الحركات، والـ `WAC` (`معلقة على بوابة 2`)

#### English (EN)
- **Dev Bilal delivers:** 3NF migrations (`ItemCategories`, `Items`, `ItemPurchaseUnits`, `Suppliers`, `PurchaseInvoices` with `rowversion`, `PurchaseInvoiceLines`, `StockIssues`, `StockIssueLines`, append-only `StockMovements` per ADR-0004, `WarehouseStockCounts`), `WacCalculator` (**Purchase Unit** → **Base Unit**, **Bonus Quantity** cost dilution, chronological **WAC** replay from last **Period Close**), `StockPostingService` (`WITH (UPDLOCK, ROWLOCK)` + online negative-stock block `409 NEGATIVE_STOCK`), disk attachment archive (outside SQL Express 10 GB cap), `ClosedXML` ~325-item Excel import & RTL `.xlsx` exports, and server-side price masking (`wacCost`/totals → `null` when `!canViewPrices`).
- **Dev Musab delivers:** `DocumentFormLayout` (dynamic line arrays via `TanStack Form`, `decimal.js-light` sticky previews, Local Draft Auto-Save recovery, 24h back-entry switch) + `ItemCombobox` (instant normalized Arabic search), and screens: `/warehouse/items`, `/warehouse/purchases`, `/warehouse/purchases/new`, `/warehouse/issues`, `/warehouse/stock-counts`, `/admin/suppliers`.
- **API Contract Seam:**
  - `GET/POST/PUT /api/warehouse/items` + `POST /api/warehouse/items/import-excel` · `GET/POST/PUT /api/warehouse/suppliers`.
  - `GET/POST/PUT /api/warehouse/purchase-invoices` (`rowversion` → `409`) + `POST/GET /api/warehouse/purchase-invoices/{id}/attachment`.
  - `GET/POST /api/warehouse/issues` (`409 NEGATIVE_STOCK`, `202 LATE_ENTRY_PENDING`).
  - `GET/POST /api/warehouse/stock-counts` · `GET /api/warehouse/reports/historical-stock.xlsx` · `GET /api/warehouse/reports/purchase-suggestions.xlsx`.
- **E2E Exit Gate 3 (Must Pass Live Before M4):**
  1. Import Excel catalog (~325 **Items**, 19 categories) via UI; Arabic duplicates are caught and normalized cleanly.
  2. Post a **Purchase Invoice** with **Purchase Units**, **Bonus Quantity**, and uploaded PDF/image → file downloads cleanly from disk archive, `StockMovements` records the entry, and `Item.WacCost` reflects bonus dilution.
  3. Logged in as Warehouse **Assistant** without financial permission → API returns `null` for all prices/`wacCost` and UI renders zero financial numbers.
  4. Attempt an online **Issue** exceeding **Main Warehouse** balance → blocked with `NEGATIVE_STOCK`.
  5. Edit an older invoice (via CFO approval) → chronological **WAC** replays accurately; stale `rowversion` returns `409`; historical stock & purchase-suggestion `.xlsx` files open cleanly in Excel with RTL layout.

#### العربية (AR)
- **يسلّم Dev Bilal:** ترحيلات المخزن وسجل الحركات (`StockMovements` للإضافة فقط وفق ADR-0004)، `WacCalculator` (تحويل وحدات الشراء، توزيع البونص، وإعادة احتساب `WAC` تسلسلياً)، `StockPostingService` بقفل `UPDLOCK` ومنع السالب (`NEGATIVE_STOCK`)، أرشفة مرفقات الفواتير على القرص، استيراد ~325 صنفاً وتصدير `.xlsx` عبر `ClosedXML`، وحجب الأسعار على الخادم.
- **يسلّم Dev Musab:** قوالب `DocumentFormLayout` (مع `decimal.js-light` وحفظ المسودة التلقائي) و`ItemCombobox`، وشاشات `/warehouse/items` و`/warehouse/purchases` (`+/new`) و`/warehouse/issues` و`/warehouse/stock-counts` و`/admin/suppliers`.
- **عقد الـ API المشترك:**
  - `GET/POST/PUT /api/warehouse/items` (+ `import-excel`) · `GET/POST/PUT /api/warehouse/suppliers`.
  - `GET/POST/PUT /api/warehouse/purchase-invoices` (مع `rowversion` والمرفقات `.../attachment`) · `GET/POST /api/warehouse/issues` · `GET/POST /api/warehouse/stock-counts` · تقارير `historical-stock.xlsx` و`purchase-suggestions.xlsx`.
- **بوابة E2E للمرحلة 3 (شرط الانتقال للمرحلة 4):**
  1. استيراد دليل الأصناف (~325 صنفاً) من إكسل عبر الواجهة مع كشف التكرار العربي.
  2. ترحيل **فاتورة شراء** بوحدات شراء و**بونص** ومرفق PDF/صورة ← تنزيل المرفق بنجاح وعكس البونص في `WacCost`.
  3. دخول **مساعد مخزن** بلا صلاحية مالية ← السيرفر يرجع `null` لكل الأسعار والواجهة لا تعرض أي رقم مالي.
  4. رفض أي **صرف** أونلاين يتجاوز رصيد المخزن الرئيسي (`NEGATIVE_STOCK`).
  5. تعديل فاتورة سابقة بموافقة المدير المالي يعيد احتساب `WAC` تسلسلياً، ويرفض `rowversion` القديم بـ `409`، وتُفتح ملفات `.xlsx` بنسق RTL سليم.

---

### Milestone 4 — Workshops, Recipes, Trays & 7% Rule *(Core MVP Complete & VPS Launch)* (`blocked-by: Gate 3`)
### المرحلة 4 — المشاغل، الوصفات، الصواني، وقاعدة 7% *(اكتمال الـ MVP والإطلاق)* (`معلقة على بوابة 3`)

#### English (EN)
- **Dev Bilal delivers:** 3NF migrations (`TrayTypes`, effective-dated `Recipes` with `rowversion` & flattened raw `RecipeLines`, `ProductionBatches`, `WorkshopCustodyBalances`, `WorkshopWasteEntries`, `WorkshopStockCounts`, `ShowroomReceipts`, `TrayMovements`), `TareWeightCalculator` (`Net = Gross − Count × Tare`), `WorkshopDeviationCalculator` (`Shortage / (Opening + PeriodIssues)` vs `7%`), temporary negative **Workshop Custody** with immediate alert, **Waste** approval, automatic **Reconciliation Entry** on count approval, **Tray Custody** (`CFO` & `A2` returns only), and **first live Contabo VPS production launch** (Docker Compose + Caddy SSL + Docker Secrets + daily `backup.sh` cron).
- **Dev Musab delivers:** `TareCalculator` (52px touch live net-weight preview) + 7% **Waste Deviation** status gauge, and screens: `/workshops/recipes`, `/workshops/production`, `/workshops/custody`, `/workshops/waste`, `/workshops/stock-counts`, `/showrooms/receipts`, `/showrooms/trays`, `/admin/tray-types`.
- **API Contract Seam:**
  - `GET/POST/PUT /api/admin/tray-types` · `GET/POST /api/workshops/recipes`.
  - `GET/POST /api/workshops/production` (`NetWeight` | `DirectCount`, returns `hasNegativeCustodyWarning`) · `GET /api/workshops/custody`.
  - `GET/POST /api/workshops/waste` · `GET/POST /api/workshops/stock-counts`.
  - `GET/POST /api/showrooms/receipts` · `GET /api/showrooms/trays/balances` + `POST /api/showrooms/trays/returns`.
- **E2E Exit Gate 4 — MVP Sign-Off (Must Pass Live on Contabo VPS Before M5):**
  1. Full floor lifecycle passes live on tablet: **Purchase Invoice** → **Issue** to **Workshop** → **Production** (both **Tare Weight** net mode and direct count using effective-dated **Recipe**) → **Showroom** receipt with **Trays** → **Assistant 2** records empty **Tray** return.
  2. Production exceeding **Workshop Custody** posts with temporary negative balance and triggers immediate notification alert.
  3. **Assistant 2** submits reasoned **Waste** → stays pending until **CFO** approves.
  4. Random **Workshop** **Stock Count** computes **Waste Deviation**; >7% raises alert, and CFO approval posts automatic **Reconciliation Entry** resetting theoretical balance.
  5. Live Contabo VPS serves HTTPS via Caddy, Docker Secrets hold credentials, and daily `backup.sh` produces a verified SQL `.bak` + archive backup.

#### العربية (AR)
- **يسلّم Dev Bilal:** ترحيلات المشاغل والمعارض والصواني، `TareWeightCalculator`، `WorkshopDeviationCalculator` (قاعدة 7%)، الوصفات المؤرخة المفككة للخامات، ذمة المشغل بالسالب المؤقت مع التنبيه، اعتماد التالف، قيد التسوية الآلي عند اعتماد الجرد، عهدة الصواني (`CFO` و`A2` فقط للاسترداد)، و**الإطلاق الإنتاجي الأول على Contabo VPS**.
- **يسلّم Dev Musab:** قالب `TareCalculator` ومؤشر انحراف الـ 7%، وشاشات `/workshops/*` و`/showrooms/*` و`/admin/tray-types`.
- **عقد الـ API المشترك:**
  - `GET/POST/PUT /api/admin/tray-types` · `GET/POST /api/workshops/recipes` · `GET/POST /api/workshops/production` · `GET /api/workshops/custody` · `GET/POST /api/workshops/waste` · `GET/POST /api/workshops/stock-counts` · `GET/POST /api/showrooms/receipts` · `GET /api/showrooms/trays/balances` + `POST .../returns`.
- **بوابة E2E للمرحلة 4 — اعتماد الـ MVP (شرط الانتقال للمرحلة 5):**
  1. نجاح دورة العمل الكاملة على التابلت: **شراء** ← **صرف لمشغل** ← **إنتاج** (بالوزن الصافي للصواني وبالعدد وفق الوصفة السارية) ← **استلام معرض بالصواني** ← **استرداد الصواني الفارغة**.
  2. الإنتاج المتجاوز لذمة المشغل يقبل السالب المؤقت ويطلق إشعار تنبيه فوري.
  3. تالف المشغل من المساعد الثاني يبقى معلقاً حتى اعتماد المدير المالي.
  4. الجرد العشوائي يحسب **نسبة الانحراف** (>7% تنبيه) واعتماد المدير المالي ينشئ **قيد تسوية** تلقائياً.
  5. خادم Contabo يعمل بـ HTTPS عبر Caddy مع `Docker Secrets` ونسخة احتياطية يومية مجرّبة.

---

### Milestone 5 — Profitability, Forecasts & PDF Reports (`blocked-by: Gate 4`)
### المرحلة 5 — الربحية، التوقعات، وتقارير `PDF` (`معلقة على بوابة 4`)

#### English (EN)
- **Dev Bilal delivers:** 3NF migrations (`MonthlyExpenses`, `ManualProductCosts`, isolated `HistoricalSalesReferences`), cost resolver (**Manual Cost** completely overrides BOM + **WAC** in L1 & L2 while keeping raw custody deduction), **Profit Level 1** (per **Workshop**/**Showroom**) & **Profit Level 2** (consolidated net profit with zero double-counting), seasonal forecasts & What-If simulator, and branded Arabic RTL `QuestPDF` reports (`SystemSettings` name, logo, `CompanyAddress`, decimals).
- **Dev Musab delivers:** CFO-only screens (`/finance/profitability`, `/finance/expenses`, `/finance/manual-costs`, `/finance/forecasts`, `/finance/reports`) + live monthly KPI cards on `/dashboard` (rendering server figures strictly via `<Money />` with zero client accounting math).
- **API Contract Seam (CFO-only):**
  - `GET /api/finance/profitability/level-1` & `GET /api/finance/profitability/level-2`.
  - `GET/POST/PUT /api/finance/expenses` · `GET/POST/PUT /api/finance/manual-costs`.
  - `GET/POST /api/finance/historical-sales` (+ Excel import) · `POST /api/finance/forecasts/simulate`.
  - `GET /api/reports/{reportKey}` (JSON) + `GET /api/reports/{reportKey}/pdf` (`application/pdf`).
- **E2E Exit Gate 5 (Must Pass Live Before M6):**
  1. Non-CFO user attempting any `/api/finance/*` or `/api/reports/*` endpoint gets `403`.
  2. Activating a **Manual Cost** completely replaces automatic BOM + **WAC** cost across **Profit Level 1** and **Profit Level 2** while raw ingredients still deduct from **Workshop Custody**.
  3. **Profit Level 2** consolidated net profit matches manual accounting verification with zero double-counting of internal transfers.
  4. Importing `HistoricalSalesReferences` powers forecasts/What-If without changing any live stock balance.
  5. Every mandatory report downloads as a valid, branded Arabic RTL `QuestPDF` document reflecting `SystemSettings`.

#### العربية (AR)
- **يسلّم Dev Bilal:** ترحيلات `MonthlyExpenses` و`ManualProductCosts` و`HistoricalSalesReferences` (المعزولة عن المخزون)، استبدال التكلفة اليدوية بالكامل في المستويين 1 و2 مع بقاء خصم الخامات، حاسبتا الربحية L1/L2 دون ازدواجية، التوقعات الموسمية و`What-If`، وتقارير `QuestPDF` العربية بهوية المنشأة وعنوانها.
- **يسلّم Dev Musab:** شاشات المالية للمدير المالي (`/finance/profitability`, `/finance/expenses`, `/finance/manual-costs`, `/finance/forecasts`, `/finance/reports`) وتفعيل مؤشرات `/dashboard` الحية عبر `<Money />`.
- **عقد الـ API المشترك (للمدير المالي فقط):**
  - `GET /api/finance/profitability/level-1|level-2` · `GET/POST/PUT /api/finance/expenses` · `GET/POST/PUT /api/finance/manual-costs` · `GET/POST /api/finance/historical-sales` · `POST /api/finance/forecasts/simulate` · `GET /api/reports/{reportKey}` (+ `/pdf`).
- **بوابة E2E للمرحلة 5 (شرط الانتقال للمرحلة 6):**
  1. أي مستخدم غير المدير المالي يتلقى `403` على جميع نقاط المالية والتقارير.
  2. تفعيل **التكلفة اليدوية** يستبدل التكلفة الآلية بالكامل في المستويين 1 و2 مع استمرار خصم الخامات من ذمة المشغل.
  3. تطابق صافي الربح الموحد (المستوى 2) محاسبياً دون أي تكرار للتحويلات الداخلية.
  4. استيراد المبيعات التاريخية يغذي التوقعات دون المساس بأي رصيد مخزني حالي.
  5. تنزيل وطباعة كافة التقارير الإلزامية كملفات `QuestPDF` عربية سليمة بهوية `SystemSettings`.

---

### Milestone 6 — AI Agent & Split-Screen Invoice Studio (`blocked-by: Gate 5`)
### المرحلة 6 — الوكيل الذكي واستوديو الفواتير (`معلقة على بوابة 5`)

#### English (EN)
- **Dev Bilal delivers (DB, Security & Deterministic Core):** 3NF migrations (`AiWalletSettings`, `AiUsageLogs`, `AiWriteProposals`), Data Protection/AES Gemini key encryption, local token-spend budget ledger + `402/429` alerts (per resolved `PRD.md` §7 — no Google balance API exists), deterministic RBAC/price-masked `Erp.Core` query/action handlers, invoice disk archival & normalized `Items` matcher, and single-use `proposalToken` confirmation + `AuditLog`.
- **Dev Musab delivers (AI Agent & UI Owner End-to-End):** Server-side **AI Agent** via `Microsoft.Extensions.AI` + Gemini in `Erp.Core/Features/Ai` & `Erp.Api/Endpoints/AiEndpoints.cs` (zero API keys in browser), system prompts, Batch 1 read-only & Batch 2 proposal tool bindings (`POST /api/ai/chat`), isolated zero-tool printed invoice OCR (`POST /api/ai/invoices/parse`), plus `AiAssistantDrawer`, local-budget `WalletBar` (`\$5/\$10/\$20` cap update + Google AI Studio Billing link), `ProposalDiffCard`, and `/warehouse/purchases/ai-studio`.
- **API Contract Seam:**
  - `GET /api/ai/wallet` & `POST /api/ai/wallet/topup` (**Dev Bilal** — encrypted key & local budget cap) · `POST /api/ai/proposals/{token}/confirm` (**Dev Bilal** — consumes single-use token + writes `AuditLog`).
  - `POST /api/ai/chat` (**Dev Musab** — deterministic answer or structured `proposal` + `proposalToken`) · `POST /api/ai/invoices/parse` (**Dev Musab** — isolated OCR).
- **E2E Exit Gate 6 (Must Pass Live Before M7):**
  1. Prompt-injection test by an **Assistant** asking for item costs or net profit returns zero financial data (blocked at server tool layer before Gemini).
  2. All Batch 1 read-only AI questions return deterministic figures matching live SQL reports, and `WalletBar` increments token usage accurately.
  3. Batch 2 price/permission edit generates a `ProposalDiffCard`; nothing changes in DB until CFO clicks **[Confirm]**, `AuditLog` records Before/After, and reusing the same `proposalToken` fails with `409`.
  4. Uploading a printed PDF/image invoice in **Split-Screen Invoice Studio** archives the original, separates `matchedItems` from `newItems`, blocks Step 2 until new items are defined, then posts the **Purchase Invoice** cleanly.

#### العربية (AR)
- **يسلّم Dev Bilal (القاعدة والأمان والمعالجات الحتمية):** ترحيلات `AiWalletSettings` و`AiUsageLogs` و`AiWriteProposals`، تشفير مفتاح Gemini وسجل سقف الميزانية المحلي للـ Tokens وتنبيهات `402/429`، المعالجات الحتمية المحكومة بالصلاحيات وحجب الأسعار، أرشفة الفواتير ومطابقة الأصناف، وتأكيد `proposalToken` أحادي الاستخدام مع `AuditLog`.
- **يسلّم Dev Musab (مالك بناء الوكيل الذكي والواجهات بالكامل):** بناء **الوكيل الذكي (`AI Agent`)** عبر `Microsoft.Extensions.AI` + `Gemini` على الخادم (`Erp.Core/Features/Ai` و`Erp.Api/Endpoints/AiEndpoints.cs` بصفر مفاتيح في المتصفح)، والـ Prompts، وربط أدوات الدفعتين 1 و2 (`POST /api/ai/chat`)، وقارئ الفواتير المعزول (`POST /api/ai/invoices/parse`)، مع `AiAssistantDrawer` و`WalletBar` (`\$5/\$10/\$20`) و`ProposalDiffCard` و`/warehouse/purchases/ai-studio`.
- **عقد الـ API المشترك:**
  - `GET /api/ai/wallet` و`POST /api/ai/wallet/topup` و`POST /api/ai/proposals/{token}/confirm` (**Dev Bilal**) · `POST /api/ai/chat` و`POST /api/ai/invoices/parse` (**Dev Musab**).
- **بوابة E2E للمرحلة 6 (شرط الانتقال للمرحلة 7):**
  1. فشل أي محاولة حقن أوامر من **مساعد** لاستخراج أسعار أو أرباح (تُحجب في طبقة الأدوات قبل Gemini).
  2. تطابق إجابات الدفعة 1 مع التقارير الحية وتحديث استهلاك `WalletBar` بدقة.
  3. عدم تنفيذ مقترحات الدفعة 2 إلا بنقر **[تأكيد]** وتوثيقها في `AuditLog` ورفض إعادة استخدام `proposalToken` بـ `409`.
  4. نجاح مسار الفاتورة المطبوعة بخطوتين في الاستوديو المقسوم بعد تصفير الأصناف الجديدة.

---

### Milestone 7 — Offline Sync & Resale Packaging (`blocked-by: Gate 6`)
### المرحلة 7 — مزامنة الأوفلاين وتغليف إعادة البيع (`معلقة على بوابة 6`)

#### English (EN)
- **Dev Bilal delivers:** End-to-end offline replay verification across all write endpoints (aligned with `PRD.md` §7: idempotent `200`/`201` replay; >24h server-receive entries return `202 LATE_ENTRY_PENDING` preserving `X-Client-Created-At` and posting into current open period if original month is closed; offline-only negative **Main Warehouse** **Issue** exception accepted at last known **WAC** with immediate alert to **CFO** & **Assistant** while online Issues remain blocked), finalized `deploy/customer-template/`, and full SQL `.bak` + archive disaster-recovery drill.
- **Dev Musab delivers:** `@erp/sdk/offline` per-UID `Dexie.js` outbox (reusing `Idempotency-Key` & `X-Client-Created-At` headers), warm catalog cache, logout guard while `pendingCount > 0`, silent Firebase token refresh on reconnect, persistent Top Offline Sync & Quarantine Bar, and `apps/demo-resale-ui` 2nd-customer proof.
- **E2E Exit Gate 7 — Product Release Sign-Off:**
  1. Disconnect tablet Wi-Fi → record production/issues → reload PWA → attempt logout (blocked while pending > 0) → reconnect → queue drains automatically with zero duplicate rows.
  2. Sync an offline entry delayed >24h → routes to **Approval Requests** showing `X-Client-Created-At` (and posts to current open period if original month is closed).
  3. Sync an offline **Main Warehouse** **Issue** that goes negative → accepted as offline-sync-only exception with last known `WAC` + immediate alert to CFO & Assistant (while online issue still blocks negative stock).
  4. Spin up a clean **second customer instance** from `deploy/customer-template/` + connect `apps/demo-resale-ui` with zero backend or `@erp/sdk` code edits, and verify full backup + restore recovery.

#### العربية (AR)
- **يسلّم Dev Bilal:** التحقق الشامل من إعادة إرسال الأوفلاين على كل نقاط الكتابة (وفق القسم 7 في `PRD.md`: ثبات `Idempotency-Key`، تحويل المتأخر >24 ساعة لـ `202 LATE_ENTRY_PENDING` مع حفظ `X-Client-Created-At` والترحيل للفترة المفتوحة إذا كان شهرها مقفلاً، وقبول **الصرف** الأوفلاين المسبب للسالب كاستثناء خاص بالأوفلاين بآخر `WAC` معروف وتنبيه فوري مع بقاء المنع أونلاين)، إنهاء `deploy/customer-template/`، وتجربة الاستعادة الكاملة.
- **يسلّم Dev Musab:** طابور `Dexie.js` المعزول بالمستخدم في `@erp/sdk/offline`، كاش الدليل، منع الخروج قبل المزامنة، تجديد التوكن تلقائياً، شريط الأوفلاين العلوي، وتطبيق `apps/demo-resale-ui` لإثبات إعادة البيع.
- **بوابة E2E للمرحلة 7 — الإطلاق النهائي للمنتج:**
  1. قطع الشبكة ← تسجيل حركات ← تحديث الصفحة ← منع الخروج والمعلق > 0 ← عودة الاتصال والمزامنة تلقائياً بصفر تكرار.
  2. مزامنة حركة متأخرة >24 ساعة ← تتحول لـ **طلب موافقة** بعرض `X-Client-Created-At` (وترحّل للفترة المفتوحة إذا كان شهرها مقفلاً).
  3. مزامنة **صرف** أوفلاين يسبب سالباً في المخزن الرئيسي ← يُقبل كاستثناء أوفلاين فقط مع تنبيه فوري للمدير المالي والمساعد.
  4. تشغيل **نسخة عميل ثانٍ** نظيفة من `deploy/customer-template/` وربطها بـ `apps/demo-resale-ui` بصفر تعديل في الخلفية أو `@erp/sdk`، مع نجاح تجربة النسخ والاستعادة.
