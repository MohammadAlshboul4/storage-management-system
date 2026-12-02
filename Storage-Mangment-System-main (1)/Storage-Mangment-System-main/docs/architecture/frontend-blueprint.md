# Frontend Blueprint (Headless SDK, Locked UI Kit & Tablet-First RTL)
# المخطط الهندسي للواجهة الأمامية (حزمة SDK معزولة، قوالب مقفلة، وتابلت عربي RTL)

> **Role of this document (EN):** **How** to build the frontend, `@erp/sdk`, offline flows, and AI Agent UI (Dev Musab track).
> - **What** to build (requirements, MVP scope, open questions): [`PRD.md`](../../PRD.md) (bilingual EN/AR)
> - **Screens & role navigation:** [`screen-map.md`](./screen-map.md) (unified Google login + full screen inventory)
> - **Full roadmap & API contracts (M1–M7):** [`unified-roadmap.md`](./unified-roadmap.md) (single canonical delivery roadmap, API contracts & E2E gates)
> - **Backend counterpart (Dev Bilal track):** [`docs/architecture/backend-blueprint.md`](./backend-blueprint.md)
> - **Why** major choices were made: [`docs/adr/`](../adr/) (especially ADR-0001, ADR-0005, ADR-0006, ADR-0007)
> - **Domain terms:** [`GLOSSARY.md`](../../GLOSSARY.md)
>
> **دور هذه الوثيقة (AR):** **كيف** نبني الواجهة الأمامية، وحزمة `@erp/sdk`، وتدفقات الأوفلاين، وواجهات الوكيل الذكي (مسار Dev Musab).
> - **ماذا** نبني (المتطلبات، نطاق الـ MVP، الأسئلة المفتوحة): [`PRD.md`](../../PRD.md) (ثنائي اللغة EN/AR)
> - **خريطة الشاشات والتنقل:** [`screen-map.md`](./screen-map.md) (الدخول الموحد بـ Google + جرد كافة الشاشات)
> - **خارطة التنفيذ الكاملة وعقود الـ API (M1–M7):** [`unified-roadmap.md`](./unified-roadmap.md) (الخارطة الموحدة الوحيدة وعقود الربط وبوابات الخروج)
> - **المخطط المقابل للخلفية (مسار Dev Bilal):** [`docs/architecture/backend-blueprint.md`](./backend-blueprint.md)
> - **لماذا** اتُّخذت القرارات الكبرى: [`docs/adr/`](../adr/) (خصوصاً ADR-0001 و0005 و0006 و0007)
> - **المصطلحات المعتمدة:** [`GLOSSARY.md`](../../GLOSSARY.md)

> [!IMPORTANT]
> **Guiding rules (EN):**
> 1. **Two workspace packages only (`pnpm`):** `@erp/sdk` (zero UI/CSS) + `apps/qasr-pwa` (pure presentation).
> 2. **Never block on backend readiness:** agree on the endpoint DTO contract at the start of each milestone and run **MSW (Mock Service Worker)** locally until `Erp.Api` is ready.
> 3. **Compose, never invent:** feature screens assemble the 6 locked ERP patterns in `src/ui/patterns/`; raw `<button>`, `<table>`, and custom skeletons inside `src/features/` are lint errors (ADR-0007).
>
> **القواعد الحاكمة (AR):**
> 1. **حزمتان فقط في مساحة العمل (`pnpm`):** حزمة `@erp/sdk` (بلا أي كود واجهة أو CSS) + تطبيق `apps/qasr-pwa` (عرض وتفاعل فقط).
> 2. **لا انتظار لجاهزية الخلفية أبداً:** يُتفق على شكل الـ DTO في بداية كل مرحلة، وتعمل الواجهة عبر **MSW** محلياً لحين جهوزية `Erp.Api`.
> 3. **ركّب ولا تخترع:** تُبنى شاشات الميزات من القوالب الـ 6 المقفلة في `src/ui/patterns/`؛ ويُعد استخدام `<button>` أو `<table>` الخام أو سكيليتون مخصص داخل `src/features/` خطأ فحص آلي (ADR-0007).

---

## 1. Architecture & package boundaries / حدود الحزم ومسار البيانات

```mermaid
flowchart TD
    Screen["Feature Screen in qasr-pwa (src/ui/patterns)"] --> Form["TanStack Form + Zod (UX validation)"]
    Form --> SDKReact["@erp/sdk/react (TanStack Query options & keys)"]
    subgraph SDK["@erp/sdk (Pure TypeScript — Zero UI)"]
        SDKReact --> Mode{"Online?"}
        Mode -->|"Online"| Transport["http-client: Bearer + Idempotency-Key + ClientCreatedAt"]
        Mode -->|"Offline (Milestone 7)"| Outbox[("Dexie.js Outbox (per Firebase UID)")]
        Outbox -->|"Reconnect + silent token refresh"| Transport
        Transport --> Problem["ProblemDetails mapper (Arabic ErpApiError)"]
    end
    Transport -->|HTTPS| API["Erp.Api (.NET 10) or MSW in dev/test"]
    Problem -->|"403 Forbidden"| Evict["Evict cached permissions & refresh UI"]
    Problem -->|"409 Conflict"| Stale["Prompt user to refresh document"]
```

### English (EN)

| Layer | Location | Owns | Must NEVER contain |
|---|---|---|---|
| **Core SDK** | `packages/erp-sdk` (`@erp/sdk`) | OpenAPI types & client, Firebase Auth + single-flight token refresh, `IdempotencyKey` / `ClientCreatedAt` injection, `ServerClock`, Arabic text normalizer, `Dexie.js` offline outbox | React imports, JSX, DOM, CSS, customer branding |
| **React Query Bridge** | `packages/erp-sdk/src/react` (`@erp/sdk/react`) | Canonical `queryKeys`, `queryOptions`, `mutationOptions`, `403` live-RBAC cache invalidation | UI components, routing, styling |
| **Locked UI Kit** | `apps/qasr-pwa/src/ui` | ~14 RTL-ready Shadcn/Radix primitives, 6 ERP page patterns, `<Money />`, `<Quantity />`, `<ItemCombobox />`, `<TareCalculator />` | Hardcoded API calls or customer-specific business rules |
| **Feature Slices** | `apps/qasr-pwa/src/features` | Screen workflows mirroring backend modules (`governance`, `warehouse`, `workshops`, `showrooms`, `finance`, `ai-agent`) | Raw HTML controls, custom `animate-pulse`, direct `fetch()`, WAC/profit formulas |
| **Brand Layer** | `apps/qasr-pwa/src/brand` | `tokens.css`, logo, PWA manifest defaults (overridden at runtime by `SystemSettings`) | Business logic or thresholds |

### العربية (AR)

| الطبقة | المسار | المسؤوليات | يُمنع احتواؤها على |
|---|---|---|---|
| **نواة الـ SDK** | `packages/erp-sdk` (`@erp/sdk`) | أنواع وعميل OpenAPI، مصادقة Firebase وتجديد التوكن الموحد، حقن `IdempotencyKey` و`ClientCreatedAt`، ساعة السيرفر `ServerClock`، تطبيع البحث العربي، وطابور `Dexie.js` | أي استيراد لـ React أو JSX أو DOM أو CSS أو هوية عميل |
| **جسر React Query** | `packages/erp-sdk/src/react` (`@erp/sdk/react`) | مفاتيح الكاش `queryKeys`، خيارات الاستعلام والكتابة، وإبطال كاش الصلاحيات فوراً عند `403` | مكونات بصرية أو توجيه (Routing) أو تنسيقات |
| **القالب البصري المقفل** | `apps/qasr-pwa/src/ui` | ~14 مكون Shadcn/Radix مضبوطة للعربية واللمس، القوالب الـ 6، ومكونات `<Money />` و`<Quantity />` و`<ItemCombobox />` و`<TareCalculator />` | طلبات API مباشرة أو قواعد عمل خاصة بعميل |
| **شرائح الميزات** | `apps/qasr-pwa/src/features` | شاشات وتدفقات العمل المطابقة لوحدات الخلفية (`governance`, `warehouse`, `workshops`, `showrooms`, `finance`, `ai-agent`) | أزرار/جداول HTML خام، سكيليتون عشوائي، `fetch` مباشر، أو معادلات تسعير وربح |
| **طبقة الهوية** | `apps/qasr-pwa/src/brand` | متغيرات `tokens.css`، الشعار، وإعدادات الـ PWA الافتراضية (تُقرأ القيم الفعلية من `SystemSettings`) | منطق عمل أو نسب وعتبات ثابتة |

---

## 2. Transport, money, time & offline rules / قواعد النقل والمبالغ والوقت والأوفلاين

### English (EN)
1. **Automatic write metadata (ADR-0006):** `http-client.ts` generates `IdempotencyKey` (`crypto.randomUUID()`) and `ClientCreatedAt` (device UTC ISO-8601 timestamp) automatically on every write (`POST`/`PUT`/`PATCH`/`DELETE`), injecting them strictly as **HTTP Headers only** (`Idempotency-Key`, `X-Client-Created-At`)—never duplicated in JSON request bodies. Forms never generate these fields manually.
2. **Error contract (`ProblemDetails`):** `Erp.Api` returns RFC 9457 `ProblemDetails` with an Arabic user-facing `detail`, a stable `code` in extensions (e.g., `DUPLICATE_NAME`, `NEGATIVE_STOCK`, `PERIOD_CLOSED`), and standard `.NET 10` `errors` map on `400` validation failures. `http-client.ts` normalizes these into typed `ErpApiError` instances.
3. **Server-masked prices (`<Money />`):** Because the server strips financial fields (`null`) for unauthorized **Assistants**, calling `.toFixed()` directly on price/profit fields is forbidden. Render all monetary figures through `<Money amount={value} />` and `<PriceColumnGuard>`, which hide restricted columns or render `—` cleanly using `SystemSettings.decimalPlaces` (`18,3` JOD) and `tabular-nums`.
4. **Decimal UX previews:** Financial truth lives on the server. When showing live client previews (invoice line subtotals, net **Tare Weight** `gross − count × tare`), use `decimal.js-light`—never raw JS floating-point arithmetic.
5. **Authoritative server clock (`Asia/Amman`):** Tablet clocks drift. On bootstrap (`GET /api/settings/bootstrap`), `@erp/sdk` records the offset between `serverTimeUtc` and `Date.now()`. Business dates and the 24h **Back-Entry Window** indicator are evaluated in `Asia/Amman` using synced server time; if an entry exceeds the window, the submit action automatically switches to **"Submit Approval Request to CFO"** with a required reason field.
6. **Local Drafts vs. Offline Outbox (two separate mechanisms):**
   - **Local Draft Auto-Save:** Long forms (**Purchase Invoice**, **Recipe**, **Stock Count**) persist unsaved keystrokes locally per user/route to survive accidental tab closes or battery loss. Drafts never sync to the server.
   - **Offline Outbox (`Dexie.js`, Milestone 7):** Entered **only** when the user taps **Save** while offline. Scoped per Firebase `uid`, blocks logout while `pendingCount > 0`, refreshes the Firebase token on reconnect, and surfaces rejected syncs (e.g., negative **Main Warehouse** stock) in a persistent top offline bar.

### العربية (AR)
1. **حقن بيانات الكتابة تلقائياً (ADR-0006):** يولّد `http-client.ts` كلاً من `IdempotencyKey` (`crypto.randomUUID()`) و`ClientCreatedAt` (وقت الجهاز بصيغة UTC ISO-8601) تلقائياً في كل عملية كتابة، ويحقنهما حصراً كـ **ترويسات HTTP فقط** (`Idempotency-Key` و`X-Client-Created-At`) دون تكرارهما داخل جسم JSON. لا تولّد النماذج هذه الحقول يدوياً أبداً.
2. **عقد الأخطاء الموحد (`ProblemDetails`):** يُرجع `Erp.Api` استجابة `ProblemDetails` تتضمن `detail` بالرسالة العربية الجاهزة للمستخدم، وحقل `code` ثابت داخل `extensions` (مثل `DUPLICATE_NAME`, `NEGATIVE_STOCK`, `PERIOD_CLOSED`)، وحقل `errors` القياسي من `.NET 10` لأخطاء التحقق `400`. ويحوّلها `http-client.ts` إلى `ErpApiError` موحد.
3. **التعامل الآمن مع الأسعار المحجوبة (`<Money />`):** لأن الخادم يُرجع `null` للحقول المالية للمساعدين غير المخولين، يُمنع استدعاء `.toFixed()` مباشرة على أي سعر أو ربح. تُعرض جميع المبالغ حصراً عبر `<Money amount={value} />` و`<PriceColumnGuard>` لإخفاء العمود أو عرض `—` بأمان وفق خانات `SystemSettings` (`18,3` د.أ) وبمحاذاة `tabular-nums`.
4. **المعاينات العشرية اللحظية:** الحقيقة المحاسبية على الخادم دائماً. عند عرض معاينة فورية أثناء الكتابة (إجمالي سطر فاتورة، أو الوزن الصافي `الوزن القائم − العدد × وزن الصينية الفارغة`)، تُستخدم `decimal.js-light` حصراً وتُمنع حسابات `Float` العادية.
5. **ساعة السيرفر المرجعية (`Asia/Amman`):** ساعات التابلت قد تنحرف؛ لذا يحسب `@erp/sdk` فرق التوقيت من `serverTimeUtc` عبر `GET /api/settings/bootstrap` عند الإقلاع. يُفحص التاريخ التجاري ومؤشر **مهلة الـ 24 ساعة** بتوقيت `Asia/Amman` المزامَن؛ وإذا تجاوز التاريخ المهلة، يتحول زر الحفظ تلقائياً إلى **«رفع طلب موافقة للمدير المالي»** مع إظهار حقل السبب الإلزامي.
6. **الفصل الصارم بين المسودة المحلية وطابور الأوفلاين:**
   - **المسودة التلقائية (`Local Draft Auto-Save`):** تحفظ النماذج الطويلة (فاتورة الشراء، الوصفة، الجرد) ما يكتبه المستخدم لحظياً على الجهاز لاستعادته عند إغلاق الشاشة بالخطأ، ولا تُرسل للخادم أبداً.
   - **طابور الأوفلاين (`Dexie.js Outbox` — المرحلة 7):** لا يدخله المستند إلا **بعد** نقر «حفظ» أثناء انقطاع الإنترنت. يُعزل بمعرّف المستخدم `uid`، ويمنع تسجيل الخروج قبل المزامنة، ويجدد توكن Firebase عند عودة الشبكة، ويعرض الحركات المرفوضة (مثل السالب في المخزن الرئيسي) في شريط علوي واضح.

---

## 3. Tablet RTL craft & the 6 locked patterns / معايير التابلت العربي والقوالب الـ 6 المقفلة

### English (EN)
1. **Native Arabic RTL & Typography:**
   - Root `<html lang="ar" dir="rtl">`; strictly CSS logical utilities (`ms-*`, `me-*`, `ps-*`, `pe-*`, `start-*`, `end-*`, `text-start`). Hard `left`/`right` utilities are banned.
   - Font pairing: **`IBM Plex Sans Arabic`** (`letter-spacing: 0`, body `15–17px`, line-height `1.65`, no faux italics) + **`IBM Plex Mono`** with Western digits (`0–9`, `tabular-nums`) for quantities, weights, and JOD amounts; wrap signed deltas (`+12%`, `-3`) in `<bdi dir="ltr">`.
   - High-contrast warm daylight palette suited for bright bakery floors, defined once in `src/brand/tokens.css` (`4px` spacing grid; `52px` touch targets on floor screens).
2. **Adaptive Role-Aware App Shell:**
   - Wide screens (`>= 1024px`): collapsible right sidebar.
   - Portrait tablets (`< 1024px`): touch bottom navigation bar + slide-over sheet.
   - Navigation items filter dynamically from live permissions (`GET /api/me`) so **Assistants** see only their 3–4 daily screens.
3. **The 6 Locked ERP Page Patterns (`src/ui/patterns/`):**
   - `<PageShell />`: standard header, breadcrumb, status badge, and single primary action slot.
   - `<DataView />`: wraps a TanStack `query` and renders the **single unified skeleton** (`table | form | cards`), empty state, or retryable error state.
   - `<ErpDataTable />`: `@tanstack/react-table` wrapper with normalized Arabic search, sticky tablet header, `tabular-nums` end-aligned numeric columns, and automatic masked-column hiding.
   - `<DocumentFormLayout />`: header card + dynamic line-items array + sticky bottom submit bar with automatic 24h back-entry detection and local draft recovery banner.
   - `<ConfirmOrApproveDialog />`: unified modal for destructive actions, reasoned **Locked Document** edit/cancel requests, and AI proposal confirmations.
   - `<FormField />`: label, touch input, helper text, `dir="ltr"` code/number handling, and validation message.
4. **Living gallery (`/dev/ui-kit`):** A dev-only route (`import.meta.env.DEV`) rendering all ~14 primitives and 6 patterns on one screen, audited with `unslop` in Milestone 1 so every subsequent screen inherits verified spacing and RTL craft.

### العربية (AR)
1. **العربية الأصيلة `RTL` والخطوط:**
   - جذر الصفحة `<html lang="ar" dir="rtl">`؛ واستخدام الخصائص المنطقية فقط (`ms-*`, `me-*`, `ps-*`, `pe-*`, `start-*`, `end-*`, `text-start`) ومنع `left`/`right` الصريحة.
   - الخطوط: **`IBM Plex Sans Arabic`** للنصوص (`letter-spacing: 0`، حجم المتن `15–17px`، ارتفاع السطر `1.65`، بلا خط مائل مزيف) مع **`IBM Plex Mono`** بالأرقام اللاتينية (`0–9` و`tabular-nums`) للأوزان والمبالغ، وعزل القيم ذات الإشارة (`+12%`، `-3`) داخل `<bdi dir="ltr">`.
   - لوحة ألوان نهارية دافئة عالية التباين تناسب إضاءة المشاغل، معرّفة في `src/brand/tokens.css` فقط (شبكة مسافات `4px`، وارتفاع لمس `52px` لشاشات العمل الميداني).
2. **هيكل التطبيق المتكيف حسب القياس والدور (`Adaptive Role-Aware App Shell`):**
   - الشاشات العريضة (`>= 1024px`): شريط جانبي أيمن قابل للطي.
   - التابلت بالوضع الطولي (`< 1024px`): شريط تنقل سفلي لمسي + قائمة منزلقة (`Sheet`).
   - تُفلتر عناصر التنقل تلقائياً وفق الصلاحيات الحية (`GET /api/me`) ليرى المساعد شاشاته الـ 3–4 اليومية فقط دون تشويش.
3. **قوالب الشاشات الـ 6 المقفلة (`src/ui/patterns/`):**
   - `<PageShell />`: الترويسة القياسية، مسار التنقل، شارة الحالة، ومكان زر الإجراء الرئيسي الوحيد.
   - `<DataView />`: يستقبل استعلام `TanStack Query` ويعرض **الـ Skeleton الموحد الوحيد** (`table | form | cards`) أو حالة الفراغ أو حالة الخطأ مع زر إعادة المحاولة.
   - `<ErpDataTable />`: جدول موحد (`@tanstack/react-table`) ببحث عربي مطبّع، وترويسة ثابتة للتابلت، ومحاذاة رقمية، وإخفاء آلي لأعمدة الأسعار المحجوبة.
   - `<DocumentFormLayout />`: بطاقة رأس المستند + جدول السطور الديناميكي + شريط سفلي ثابت للحفظ مع كشف مهلة الـ 24 ساعة واستعادة المسودة المحلية.
   - `<ConfirmOrApproveDialog />`: نافذة موحدة للحذف، وطلبات تعديل/إلغاء **المستندات المقفلة** مع السبب، وتأكيد مقترحات الـ AI.
   - `<FormField />`: التسمية، حقل اللمس، النص المساعد، ضبط اتجاه الأرقام/الأكواد، ورسالة التحقق.
4. **الكتالوج الحي (`/dev/ui-kit`):** مسار يعمل في بيئة التطوير فقط (`import.meta.env.DEV`) يعرض جميع اللبنات الـ 14 والقوالب الـ 6 في صفحة واحدة، ويُفحص بمهارة `unslop` في المرحلة 1 لترث كل شاشات النظام اللاحقة نفس الدقة البصرية.

---

## 4. File tree & screen shape / شجرة الملفات وشكل الشاشة

```text
StorageManagementSystem/
├─ AGENTS.md                                # entry point for AI agents & new devs
├─ PRD.md                                   # requirements (bilingual English & Arabic)
├─ GLOSSARY.md                              # domain language (English ↔ Arabic)
├─ docs/
│  ├─ architecture/
│  │  ├─ backend-blueprint.md               # Dev Bilal architecture & how-to
│  │  ├─ frontend-blueprint.md              # Dev Musab architecture & how-to
│  │  ├─ database-schema-3nf.md             # living 3NF database schema (M1–M7)
│  │  ├─ unified-roadmap.md                 # single canonical M1–M7 roadmap & E2E gates
│  │  └─ screen-map.md                      # role navigation & screen inventory
│  ├─ adr/                                  # architecture decision records (0001–0007)
│  └─ agents/                               # agent skill config
├─ .scratch/                                # active feature specs & tickets (per milestone)
│
├─ backend/
│  ├─ Erp.slnx                              # .NET 10 solution
│  ├─ Erp.Core/                             # BLL + DAL (class library)
│  │  ├─ Data/
│  │  │  ├─ AppDbContext.cs                 # EF Core 10; SaveChangesAsync writes AuditLog
│  │  │  ├─ Configurations/                 # IEntityTypeConfiguration<T> per table
│  │  │  ├─ Migrations/                     # generated by `dotnet ef`
│  │  │  └─ Seed/DefaultDataSeeder.cs       # first-run: roles, admin, base units, SystemSettings
│  │  ├─ Common/
│  │  │  ├─ BaseEntity.cs                   # Id, CreatedAtUtc, CreatedBy
│  │  │  ├─ BusinessRuleException.cs        # rule violations → 400/409
│  │  │  ├─ ICurrentUser.cs
│  │  │  ├─ BusinessClock.cs                # TimeProvider + Asia/Amman business date
│  │  │  ├─ ArabicNormalizer.cs             # folds أ/إ/آ → ا, ة → ه, ى → ي
│  │  │  └─ Money.cs                        # display rounding helpers
│  │  ├─ Features/
│  │  │  ├─ Settings/                       # SystemSettings, Units
│  │  │  ├─ Governance/                     # Users, Roles, Permissions, Approvals, AuditLog, PeriodClose
│  │  │  │  └─ PermissionService.cs         # IMemoryCache-backed live RBAC
│  │  │  ├─ Warehouse/
│  │  │  │  ├─ Entities/                    # Item, ItemPurchaseUnit, Supplier, PurchaseInvoice(+Line), StockMovement
│  │  │  │  ├─ PurchaseInvoices/
│  │  │  │  │  ├─ CreatePurchaseInvoice.cs   # Request + Response + Handler (one file per use case)
│  │  │  │  │  ├─ GetPurchaseInvoice.cs
│  │  │  │  │  └─ ListPurchaseInvoices.cs
│  │  │  │  └─ Stock/
│  │  │  │     ├─ WacCalculator.cs          # PURE function, unit tested
│  │  │  │     └─ StockPostingService.cs    # ledger insert + UPDLOCK + WAC cache update
│  │  │  ├─ Workshops/                      # effective-dated Recipes, Production, Custody, Waste, 7% rule
│  │  │  ├─ Showrooms/                      # Receipts from Workshops, Tray Custody
│  │  │  ├─ Finance/                        # ManualCost, Expenses, Profit Level 1 & 2, Forecasts
│  │  │  ├─ Reports/                        # QuestPDF documents, ClosedXML Excel exports
│  │  │  └─ Ai/                             # Microsoft.Extensions.AI + Gemini (Milestone 6)
│  │  └─ CoreServiceRegistration.cs         # AddCore(): DbContext + handlers
│  │
│  ├─ Erp.Api/                              # HTTP layer only (ASP.NET Core Minimal APIs)
│  │  ├─ Program.cs                         # DI + middleware pipeline
│  │  ├─ Endpoints/                         # SettingsEndpoints.cs, WarehouseEndpoints.cs, ...
│  │  ├─ Security/
│  │  │  ├─ FirebaseAuthSetup.cs            # AddJwtBearer → securetoken.google.com/{projectId}
│  │  │  ├─ CurrentUser.cs                  # ICurrentUser from HttpContext claims
│  │  │  ├─ IdempotencyFilter.cs            # IEndpointFilter: Idempotency-Key & X-Client-Created-At
│  │  │  └─ PermissionFilter.cs             # IEndpointFilter + .RequirePermission("...")
│  │  ├─ Errors/GlobalExceptionHandler.cs   # IExceptionHandler → Arabic ProblemDetails
│  │  ├─ Hubs/NotificationsHub.cs           # SignalR (added only if 30s polling isn't enough)
│  │  ├─ appsettings.json                   # non-secret defaults only
│  │  └─ Dockerfile
│  │
│  └─ Erp.Tests/                            # xUnit: pure logic + HTTP/OpenAPI integration tests
│
├─ frontend/                                # pnpm workspace
│  ├─ pnpm-workspace.yaml
│  ├─ package.json                          # scripts: dev, build, typecheck, lint, knip, test, gen:api
│  ├─ tsconfig.base.json                    # strict: true, noUncheckedIndexedAccess: true
│  ├─ eslint.config.mjs                     # ADR-0005 & ADR-0007 guardrails
│  ├─ knip.json                             # unused export/file detection
│  ├─ packages/
│  │  └─ erp-sdk/                           # @erp/sdk & @erp/sdk/react (zero UI — ADR-0005)
│  │     ├─ src/
│  │     │  ├─ generated/schema.d.ts        # generated via openapi-typescript from Erp.Api
│  │     │  ├─ auth/                        # Firebase JS SDK + single-flight token refresh
│  │     │  ├─ transport/                   # openapi-fetch + Idempotency-Key + ProblemDetails mapper
│  │     │  ├─ clock/                       # ServerClock (Asia/Amman business dates)
│  │     │  ├─ domain/                      # normalizeArabic(), previewNetTareWeight()
│  │     │  ├─ offline/                     # Dexie.js user-scoped outbox (Milestone 7)
│  │     │  └─ react/                       # TanStack Query keys, queryOptions, mutationOptions
│  │     └─ package.json
│  └─ apps/
│     └─ qasr-pwa/                          # React 19 + Vite + TS + vite-plugin-pwa, RTL
│        ├─ src/
│        │  ├─ brand/                       # tokens.css, logo, default manifest (client-only UI config)
│        │  ├─ app/                         # AppShell, Router, AuthGuard, /dev/ui-kit
│        │  ├─ ui/
│        │  │  ├─ primitives/               # ~14 locked Shadcn/Radix components
│        │  │  ├─ patterns/                 # PageShell, DataView, ErpDataTable, DocumentFormLayout...
│        │  │  └─ erp/                      # Money, Quantity, ItemCombobox, TareCalculator
│        │  ├─ features/                    # mirrors Erp.Core/Features/ modules
│        │  │  ├─ settings/                 # SystemSettings, Units
│        │  │  ├─ governance/               # Users, Live RBAC, Approvals, AuditLog, PeriodClose, Notifications
│        │  │  ├─ warehouse/                # Items, PurchaseInvoices (+ Studio trigger), Issues, StockCounts
│        │  │  ├─ workshops/                # Effective-dated Recipes, Production, Custody, Waste, 7% Count
│        │  │  ├─ showrooms/                # Receipts, Tray Custody & Assistant 2 Returns
│        │  │  ├─ finance/                  # ManualCost, Expenses, Profit Level 1 & 2, Forecasts, PDF download
│        │  │  └─ ai-agent/                 # AiAssistantDrawer, WalletBar, ProposalDiffCard, InvoiceStudio
│        │  └─ mocks/                       # MSW handlers matching OpenAPI schema
│        └─ e2e/                            # Playwright RTL tablet smoke tests
│
└─ deploy/
   ├─ customer-template/                    # copy per customer sale
   │  ├─ docker-compose.yml                 # caddy + api + sqlserver + backup
   │  ├─ Caddyfile
   │  ├─ .env.example                       # domain, Firebase project id (non-secret)
   │  └─ secrets.example/                   # Docker secrets layout (real secrets never in git)
   └─ backup/backup.sh                      # cron: sqlcmd BACKUP DATABASE + invoice files off-server
```

```tsx
// apps/qasr-pwa/src/features/units/UnitsPage.tsx
export function UnitsPage() {
  const unitsQuery = useQuery(erpQueries.settings.units.list());

  return (
    <PageShell title="وحدات القياس" primaryAction={<CreateUnitTrigger />}>
      <DataView query={unitsQuery} skeleton="table" emptyTitle="لا توجد وحدات مسجلة">
        {(units) => <ErpDataTable data={units} columns={unitColumns} searchKey="name" />}
      </DataView>
    </PageShell>
  );
}
```

---

## 5. AI Agent surfaces (Milestone 6) / أسطح واجهة الوكيل الذكي (المرحلة 6)

### English (EN)
1. **Zero secrets in the browser:** The **CFO**'s Gemini API key is stored encrypted on the backend and invoked strictly via `Erp.Api` endpoints. Never place AI keys in `VITE_*` variables or client storage.
2. **Two distinct UI surfaces (never cram invoice OCR into a chat bubble):**
   - **AI Assistant Drawer (`AiAssistantDrawer`):** Slide-over panel launched from the top bar for authorized users. Hosts the **AI Wallet Bar** (`%` spent + `$5` / `$10` / `$20` reload quick-update buttons), read-only analytical answers, and **Proposal Diff Cards** (Before vs. After table + single-use `proposalToken` + explicit **[Confirm]** button) for Batch 2 price/permission edits.
   - **Split-Screen Invoice Studio (`InvoiceStudio`):** Full-screen two-step workspace opened directly from **Purchase Invoices**:
     - *Start pane (right in RTL):* zoomable original PDF/image preview.
     - *End pane (left in RTL):* Step 1 separates matched **Items** from new **Items** (with inline quick-create for **Base Unit** & **Purchase Unit** conversion); Step 2 unlocks invoice posting only once remaining new items equal `0`.

### العربية (AR)
1. **صفر مفاتيح سرية في المتصفح:** يُخزَّن مفتاح Gemini الخاص بالمدير المالي مشفراً على الخادم ويُستدعى حصراً عبر نقاط نهاية `Erp.Api`. يُمنع وضعه في متغيرات `VITE_*` أو تخزين المتصفح.
2. **فصل سطحي الاستخدام بصرياً (عدم حشر قراءة الفواتير في نافذة محادثة ضيقة):**
   - **الدرج الجانبي للوكيل الذكي (`AiAssistantDrawer`):** يُفتح من الشريط العلوي للمخولين، ويضم **شريط محفظة الرصيد** (نسبة الاستهلاك + أزرار تحديث الشحن `\$5` / `\$10` / `\$20`)، وإجابات الدفعة الأولى الحتمية، و**بطاقات مقارنة المقترحات** (جدول قبل/بعد مربوط بـ `proposalToken` أحادي الاستخدام وزر **[تأكيد الاعتماد]**) لتعديلات الأسعار والصلاحيات.
   - **استوديو استيراد الفاتورة المقسوم (`InvoiceStudio`):** شاشة عمل كاملة بخطوتين تُفتح مباشرة من زر داخل شاشة **فواتير الشراء**:
     - *النصف الأيمن:* عارض PDF/صورة الفاتورة الأصلية مع التكبير والتصغير.
     - *النصف الأيسر:* الخطوة 1 تفصل **الأصناف المطابقة** عن **الأصناف الجديدة** (مع تعريف سريع للوحدة الأساسية ووحدات الشراء)؛ والخطوة 2 لا تفتح زر ترحيل الفاتورة إلا عندما يصبح عدد الأصناف غير المعرّفة `0`.

---

## 6. Technology list / قائمة التقنيات والحزم

| Package | Purpose (EN) | الغرض (AR) | Milestone |
|---|---|---|---|
| `react`, `react-dom` (v19), `vite`, `typescript` | Core SPA build | نواة التطبيق والبناء | 1 |
| `openapi-typescript`, `openapi-fetch` | Typed OpenAPI SDK client | توليد عميل الـ API المطبوع بالأنواع | 1 |
| `@tanstack/react-query` (v5) | Server cache, polling, RBAC invalidation | إدارة كاش الخادم والتحديث الدوري | 1 |
| `react-router` (SPA mode) | Client routing & guards | التوجيه وحراس المسارات | 1 |
| `tailwindcss` (v4), `radix-ui`, `class-variance-authority`, `lucide-react` | RTL primitives & tokens | لبنات الواجهة والتصميم المنطقي RTL | 1 |
| `@tanstack/react-form`, `zod`, `@tanstack/react-table` | Dynamic forms & unified ERP tables | النماذج الديناميكية والجداول الموحدة | 1 |
| `decimal.js-light` | Safe client preview math | دقة المعاينات الحسابية في الواجهة | 1 |
| `vite-plugin-pwa` | Installable tablet PWA shell | تثبيت تطبيق الويب على التابلت | 1 |
| `vitest`, `@testing-library/react`, `msw`, `@playwright/test`, `knip` | Parallel mocking, dead-code check & RTL E2E | المحاكاة المتوازية، منع التكرار، والاختبار الآلي | 1 |
| `firebase` (Auth SDK only) | Client sign-in & ID token refresh | تسجيل الدخول وتجديد توكن الهوية | 2 |
| `dexie` | User-scoped offline outbox & warm cache | طابور الأوفلاين المعزول بالمستخدم | 7 |

- **Deliberately NOT used (EN):** Next.js/SSR, Redux/Zustand for server data, Storybook (replaced by `/dev/ui-kit`), a third `@erp/ui` package (ADR-0007), client-side WAC/profit math, CSS-only price hiding, or raw HTML controls in `src/features/`.
- **مستبعد عن قصد (AR):** أطر SSR مثل Next.js، مكتبات Redux/Zustand لبيانات الخادم، أداة Storybook (يعوضها `/dev/ui-kit`)، حزمة `@erp/ui` ثالثة (ADR-0007)، حساب WAC/الأرباح في المتصفح، إخفاء الأسعار بالـ CSS فقط، أو عناصر HTML الخام داخل `src/features/`.

---

## 7. Resale & UI swap checklist / قائمة التحقق لإعادة البيع وتبديل الواجهة

### English (EN)
- **Same layout, new bakery brand (5-minute re-skin):** edit `src/brand/` (palette, logo, manifest) and seed the new customer's `SystemSettings` (company name, currency decimals, 7%/24h thresholds, `Workshop`/`Showroom` labels, feature flags). Zero component edits.
- **Completely different UI (`apps/<client>-pwa`):** create a new app in `frontend/apps/` importing `@erp/sdk` and `@erp/sdk/react`. Auth, idempotency, live RBAC eviction, and the offline outbox work out of the box.

### العربية (AR)
- **نفس التخطيط بهوية مخبز جديد (تخصيص في 5 دقائق):** عدّل `src/brand/` (الألوان، الشعار، الـ Manifest) وازرع قيم `SystemSettings` للعميل الجديد (اسم المنشأة، الخانات العشرية، عتبات 7% و24 ساعة، مسميات `مشغل`/`معرض`، ومفاتيح الميزات) دون لمس أي مكون.
- **واجهة مختلفة جذرياً (`apps/<client>-pwa`):** أنشئ تطبيقاً جديداً في `frontend/apps/` يستورد `@erp/sdk` و`@erp/sdk/react`؛ ستعمل المصادقة، وعدم التكرار، وإبطال الصلاحيات الحية، وطابور الأوفلاين جاهزةً فوراً.

---

## 8. Build order (Milestone 1 — Dev Musab) / ترتيب البناء (المرحلة 1 — مسار Dev Musab)

### English (EN)
1. Enable `pnpm` via Corepack and scaffold `frontend/` (`pnpm-workspace.yaml`, `packages/erp-sdk`, `apps/qasr-pwa`, strict `tsconfig.base.json`, ESLint + Knip).
2. Build `@erp/sdk` transport (`http-client.ts` with `Idempotency-Key` + `X-Client-Created-At` headers, `ProblemDetails` mapper, `ServerClock`, `normalizeArabic`) + unit tests in Vitest.
3. Add initial OpenAPI contract stub (`http://localhost:5000/openapi/v1.json`) + MSW handlers for `GET /api/settings/bootstrap` (`SystemSettings` + `serverTimeUtc`) and `GET`/`POST /api/units` (`id`, `name`, `symbol`, `isActive`) so `qasr-pwa` runs standalone.
4. Configure `src/brand/tokens.css` (`IBM Plex Sans Arabic` + `IBM Plex Mono`, RTL logical tokens) and build the 8 core primitives + 4 foundational ERP patterns + `<Money />` / `<Quantity />` (adding `ConfirmOrApproveDialog` in M2 and `DocumentFormLayout` in M3 just-in-time).
5. Build `/dev/ui-kit` and run an `unslop` RTL craft pass until spacing, contrast, and alignment are clean.
6. Build the Adaptive Role-Aware `AppShell`, wire the `Units` vertical slice, and pass Playwright RTL tablet tests against MSW.
7. Swap MSW off (`VITE_USE_MOCKS=false`) against Dev Bilal's running `Erp.Api` container (`http://localhost:5000`), regenerate OpenAPI types cleanly, and pass the live Playwright RTL tablet smoke check (`Milestone 1 Done Gate`).

### العربية (AR)
1. تفعيل `pnpm` عبر Corepack وتأسيس `frontend/` (`pnpm-workspace.yaml`، وحزمتَي `packages/erp-sdk` و`apps/qasr-pwa`، وإعداد `tsconfig.base.json` الصارم و`ESLint` و`Knip`).
2. بناء طبقة النقل في `@erp/sdk` (`http-client.ts` بحقن ترويستَي `Idempotency-Key` و`X-Client-Created-At`، ومترجم `ProblemDetails`، و`ServerClock`، و`normalizeArabic`) مع اختبارات Vitest.
3. وضع عقد OpenAPI المبدئي (`http://localhost:5000/openapi/v1.json`) ومحاكي `MSW` لنقطتَي `GET /api/settings/bootstrap` (`SystemSettings` + `serverTimeUtc`) و`GET`/`POST /api/units` (`id`, `name`, `symbol`, `isActive`) ليعمل التطبيق مستقلاً.
4. ضبط `src/brand/tokens.css` (خطوط `IBM Plex Sans Arabic` و`IBM Plex Mono`، ومتغيرات الهوية المنطقية RTL) وبناء اللبنات الـ 8 الأساسية والقوالب الـ 4 التأسيسية ومكونَي `<Money />` و`<Quantity />` (مع إضافة `ConfirmOrApproveDialog` في M2 و`DocumentFormLayout` في M3 عند حاجتهما).
5. بناء شاشة `/dev/ui-kit` وإجراء مراجعة `unslop` لقواعد العربية `RTL` حتى تستقر المسافات والتباين والمحاذاة تماماً.
6. بناء هيكل التابلت المتكيف `AppShell` وربط شريحة `Units` الكاملة واجتياز اختبارات Playwright للتابلت فوق `MSW`.
7. إيقاف `MSW` (`VITE_USE_MOCKS=false`) والربط المباشر مع حاوية `Erp.Api` لدى Dev Bilal (`http://localhost:5000`)، وإعادة توليد أنواع OpenAPI بصفر أخطاء، واجتياز اختبار Playwright الحي (`Milestone 1 Done Gate`).
