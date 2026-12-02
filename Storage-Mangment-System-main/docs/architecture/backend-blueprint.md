# Backend Blueprint (Simplicity-first, Resale-ready)
# المخطط الهندسي للخلفية (البساطة أولاً، جاهز لإعادة البيع)

> **Role of this document (EN):** **How** to build the system (flow, file tree, tech stack, patterns, build order).
> - **What** to build (requirements, MVP scope, open questions): [`PRD.md`](../../PRD.md) (bilingual EN/AR)
> - **Why** major choices were made: [`docs/adr/`](../adr/)
> - **Domain terms:** [`GLOSSARY.md`](../../GLOSSARY.md)
>
> **دور هذه الوثيقة (AR):** **كيف** نبني النظام (مسار الطلب، شجرة الملفات، الحزم التقنية، الأنماط، وترتيب البناء).
> - **ماذا** نبني (المتطلبات، نطاق الـ MVP، الأسئلة المفتوحة): [`PRD.md`](../../PRD.md) (ثنائي اللغة EN/AR)
> - **لماذا** اتُّخذت القرارات الكبرى: [`docs/adr/`](../adr/)
> - **المصطلحات:** [`GLOSSARY.md`](../../GLOSSARY.md)

> [!IMPORTANT]
> **Guiding rule (EN):** 5–10 users max, ~2 active at once → **one API process, one database, no extra infrastructure**.
> Before adding any library or layer, ask: *"Would I have needed this in a WinForms + ADO.NET app?"* If not, you need a concrete reason.
>
> **القاعدة الحاكمة (AR):** 5–10 مستخدمين كحد أقصى، ونحو 2 نشطين في نفس اللحظة ← **عملية API واحدة، قاعدة بيانات واحدة، بلا بنية تحتية زائدة**.
> قبل إضافة أي مكتبة أو طبقة، اسأل: *«هل كنت سأحتاجها في تطبيق WinForms + ADO.NET؟»* إذا كان الجواب لا، فأنت بحاجة لسبب ملموس.

---

## 1. Mental model (WinForms + ADO.NET → This stack) / النموذج الذهني (من WinForms + ADO.NET إلى هذه البنية)

### English (EN)

| 3-tier WinForms app | This project |
|---|---|
| Form (UI) | React page in the PWA |
| Button click calls BLL | `@erp/sdk` sends an HTTP call to an **endpoint** |
| BLL class | **Handler** class in `Erp.Core/Features/...` |
| DAL class + `SqlCommand` | `AppDbContext` + LINQ (EF Core 10) |
| Stored procs / raw SQL | EF Core LINQ, plus raw SQL where helpful (`FromSql`) |
| Creating tables in SSMS | 3NF design on paper → C# entities → `dotnet ef migrations add` |
| Global `CurrentUser` variable | `ICurrentUser`, read from the Firebase JWT on each request |
| `try/catch` + `MessageBox` | One `GlobalExceptionHandler` returning JSON ProblemDetails |
| `SqlTransaction` | `db.Database.BeginTransactionAsync()` |

### العربية (AR)

| تطبيق WinForms بثلاث طبقات | هذا المشروع |
|---|---|
| نافذة Form (الواجهة) | صفحة React في تطبيق الـ PWA |
| نقرة زر تستدعي طبقة BLL | حزمة `@erp/sdk` ترسل طلب HTTP إلى **Endpoint** |
| فئة BLL | فئة **Handler** داخل `Erp.Core/Features/...` |
| فئة DAL + `SqlCommand` | `AppDbContext` + LINQ (`EF Core 10`) |
| Stored Procedures / SQL خام | EF Core LINQ، بالإضافة إلى SQL خام عند الحاجة (`FromSql`) |
| إنشاء الجداول يدوياً في SSMS | تصميم 3NF على الورق ← كيانات C# ← `dotnet ef migrations add` |
| متغير عام `CurrentUser` | `ICurrentUser` يُقرأ من توكن Firebase JWT في كل طلب |
| `try/catch` + `MessageBox` | معالج واحد `GlobalExceptionHandler` يرجع JSON ProblemDetails |
| `SqlTransaction` | `db.Database.BeginTransactionAsync()` |

---

## 2. Request flow / مسار الطلب

```mermaid
flowchart LR
    A["React page"] --> B["@erp/sdk: Firebase token + Idempotency-Key"]
    B -->|HTTPS| C["Caddy (SSL)"]
    C --> D["Erp.Api (Kestrel)"]
    subgraph API["Erp.Api pipeline"]
      D --> E["Exception handler"]
      E --> F["Authentication: Firebase JWT"]
      F --> G["Endpoint filter: Permission check (MemoryCache)"]
      G --> H["Validation (DataAnnotations)"]
    end
    H --> I["Handler in Erp.Core (business rules)"]
    I --> J["AppDbContext (EF Core)"]
    J --> K[("SQL Server Express")]
    I --> L["Response DTO (prices masked if no permission)"]
```

### Example: "Save a Purchase Invoice" (EN)

1. **React** calls `POST /api/warehouse/purchase-invoices` with JSON body + HTTP headers `Idempotency-Key` (GUID) and `X-Client-Created-At` (UTC ISO-8601) injected automatically by `@erp/sdk` and validated by a single shared `EndpointFilter`.
2. **Caddy** terminates HTTPS and forwards to `Erp.Api`.
3. **Authentication** validates the Firebase JWT (`401` if invalid).
4. **Permission filter** runs `.RequirePermission("warehouse.purchase.create")` via `IMemoryCache`, falling back to SQL on miss (`403` if denied).
5. **Validation** checks `[Required]`/`[Range]` attributes (`400` with standard `errors` dictionary in `ProblemDetails`).
6. **Handler** runs inside **one transaction**:
   1. If `IdempotencyKey` already exists, return the existing invoice (handles double-clicks, retries, offline re-syncs).
   2. Check the **Back-Entry Window** using **server time** (`TimeProvider` in `Asia/Amman`). Older entries create an **Approval Request**.
   3. Convert **Purchase Units** to **Base Units** and apply the **Bonus Quantity** split.
   4. Insert invoice, lines, and **Stock Movement** ledger rows.
   5. Lock the item row with `UPDLOCK`, then update cached `CurrentQty` / `WacCost`.
   6. `AuditLog` is written automatically in the `SaveChangesAsync` override.
   7. Commit.
7. Returns `201 Created` with response DTO.
8. Errors: `BusinessRuleException` → `400`/`409` `ProblemDetails` with Arabic user message in `detail` and a stable machine code in `extensions.code` (e.g. `DUPLICATE_NAME`, `NEGATIVE_STOCK`, `PERIOD_CLOSED`); unexpected errors → `500` logged via Serilog (no stack trace to client).

### مثال: «حفظ فاتورة شراء» (AR)

1. تستدعي **React** المسار `POST /api/warehouse/purchase-invoices` مع جسم JSON وترويستَي HTTP `Idempotency-Key` (GUID) و`X-Client-Created-At` (UTC ISO-8601) تُحقنان تلقائياً من `@erp/sdk` وتُفحصان عبر `EndpointFilter` واحد موحد.
2. ينهي **Caddy** تشفير HTTPS ويمرر الطلب إلى `Erp.Api`.
3. تتحقق طبقة **المصادقة** من توكن Firebase JWT (تُرجع `401` إن لم يكن صالحاً).
4. ينفّذ **فلتر الصلاحيات** `.RequirePermission("warehouse.purchase.create")` عبر `IMemoryCache`، ويرجع إلى SQL عند عدم وجوده في الكاش (يُرجع `403` عند الرفض).
5. تتحقق طبقة **التحقق من المدخلات** من سمات `[Required]`/`[Range]` (تُرجع `400` مع قاموس `errors` القياسي داخل `ProblemDetails`).
6. يعمل الـ **Handler** داخل **معاملة واحدة (`Transaction`)**:
   1. إذا كان `IdempotencyKey` موجوداً مسبقاً، يُرجع الفاتورة الموجودة (يعالج النقر المزدوج، إعادة المحاولة، ومزامنة الأوفلاين).
   2. يفحص **مهلة الإدخال الرجعي (24 ساعة)** حسب **ساعة الخادم** (`TimeProvider` بتوقيت `Asia/Amman`). الحركات الأقدم تُنشئ **طلب موافقة**.
   3. يحوّل **وحدات الشراء** إلى **الوحدة الأساسية** ويطبّق توزيع **كمية البونص**.
   4. يُدرج الفاتورة، والسطور، وقيود **سجل الحركات المخزنية**.
   5. يقفل صف الصنف بـ `UPDLOCK` ثم يحدّث النسخة المخبأة `CurrentQty` / `WacCost`.
   6. يُكتب سجل التدقيق `AuditLog` تلقائياً داخل إعادة تعريف `SaveChangesAsync`.
   7. يعتمد المعاملة (`Commit`).
7. يُرجع `201 Created` مع Response DTO.
8. الأخطاء: `BusinessRuleException` ← `400`/`409` بصيغة `ProblemDetails` تحتوي الرسالة العربية للمستخدم في `detail` وكوداً نصياً ثابتاً في `extensions.code` (مثل `DUPLICATE_NAME`، `NEGATIVE_STOCK`، `PERIOD_CLOSED`)؛ الأخطاء غير المتوقعة ← `500` تُسجَّل عبر Serilog (دون كشف Stack Trace للعميل).

---

## 3. Concurrency (ADR-0006) / التزامن (ADR-0006)

### English (EN)
At 5–10 users, conflicts come from **double-clicks, retries, and offline re-syncs**, rarely simultaneous edits:

| Risk | Fix |
|---|---|
| Double submit / retry | Unique index on `IdempotencyKey` + check before insert |
| Two stock posts on the same item | `SELECT ... WITH (UPDLOCK, ROWLOCK)` on the item inside the transaction |
| Two people editing the same document | `rowversion` on **editable headers only** (invoices, recipes) → `409` ("refresh") |

### العربية (AR)
مع 5–10 مستخدمين، تنشأ التعارضات من **النقر المزدوج وإعادة الإرسال ومزامنة الأوفلاين**، ونادراً من التعديل المتزامن:

| الخطر | الحل |
|---|---|
| إرسال مكرر / إعادة محاولة | فهرس فريد على `IdempotencyKey` + فحص قبل الإدراج |
| ترحيلان مخزنيان متزامنان على نفس الصنف | `SELECT ... WITH (UPDLOCK, ROWLOCK)` على صف الصنف داخل المعاملة |
| تعديل شخصين لنفس المستند | عمود `rowversion` على **رؤوس المستندات القابلة للتعديل فقط** (الفواتير، الوصفات) ← `409` («حدّث الصفحة») |

```csharp
await using var tx = await db.Database.BeginTransactionAsync(ct);
var item = await db.Items
    .FromSql($"SELECT * FROM Items WITH (UPDLOCK, ROWLOCK) WHERE Id = {itemId}")
    .SingleAsync(ct);
// insert StockMovement, recompute WAC, update item cache
await db.SaveChangesAsync(ct);
await tx.CommitAsync(ct);
```

---

## 4. Data-model rules / قواعد نموذج البيانات

### English (EN)
1. **Stock Movements ledger (ADR-0004):** append-only rows (item, place, base-unit qty, unit cost, business date, source document). `Item.CurrentQty` and `Item.WacCost` are caches rebuildable from the ledger.
2. **Period Close:** monthly lock; no writes or replays inside a closed period.
3. **Time:** store `UTC`; compute business dates and the 24h window in `Asia/Amman` via `TimeProvider`. Store `ClientCreatedAt` separately for offline display.
4. **Day-one write contract:** every write request carries `IdempotencyKey` + `ClientCreatedAt`, even before offline support is built.
5. **Money:** `HasPrecision(18, 3)` for amounts, `HasPrecision(18, 6)` for WAC. Store full precision; round only on display using `SystemSettings`.
6. **Invoice files:** stored on disk (Docker volume); DB stores only the relative path. Backed up with the DB.
7. **Locked Documents:** never edited in place after approval; changes go through an **Approval Request** with before/after snapshots in `AuditLog`.

### العربية (AR)
1. **سجل الحركات المخزنية (ADR-0004):** سطور للإضافة فقط (الصنف، الموقع، الكمية بالوحدة الأساسية، تكلفة الوحدة، التاريخ التجاري، المستند المصدر). `Item.CurrentQty` و`Item.WacCost` نسختان مخبأتان يمكن إعادة بنائهما من السجل.
2. **إقفال الفترة:** قفل شهري؛ لا كتابة ولا إعادة احتساب داخل أي فترة مقفلة.
3. **الوقت:** التخزين بتوقيت `UTC`؛ حساب التواريخ التجارية ومهلة الـ 24 ساعة بتوقيت `Asia/Amman` عبر `TimeProvider`. تخزين `ClientCreatedAt` منفصلاً للعرض في الأوفلاين.
4. **عقد الكتابة من اليوم الأول:** كل طلب كتابة يحمل `IdempotencyKey` + `ClientCreatedAt` حتى قبل بناء الأوفلاين.
5. **المبالغ المالية:** `HasPrecision(18, 3)` للمبالغ، و`HasPrecision(18, 6)` للمتوسط المرجح `WAC`. يُخزّن بالدقة الكاملة ويُقرّب عند العرض فقط وفق `SystemSettings`.
6. **ملفات الفواتير:** تُحفظ على القرص (Docker volume)؛ وتحفظ قاعدة البيانات المسار النسبي فقط، وتُنسخ احتياطياً مع القاعدة.
7. **المستندات المقفلة:** لا تُعدّل في مكانها بعد الاعتماد؛ تمر التغييرات عبر **طلب موافقة** مع لقطات قبل/بعد في `AuditLog`.

---

## 5. File tree / شجرة الملفات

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

### Shape of one use case / شكل حالة استخدام واحدة

```csharp
// Erp.Core/Features/Warehouse/PurchaseInvoices/CreatePurchaseInvoice.cs
// Note: Idempotency-Key (GUID) & X-Client-Created-At (UTC ISO-8601) arrive via HTTP headers (shared EndpointFilter), not in the body.
public sealed record CreatePurchaseInvoiceRequest(
    [Required] int SupplierId, DateOnly InvoiceDate,
    [MinLength(1)] List<CreatePurchaseInvoiceLine> Lines);

public sealed record CreatePurchaseInvoiceLine(int ItemId, int PurchaseUnitId,
    [Range(0.001, 1e9)] decimal Qty, decimal BonusQty, decimal LineTotal);

public sealed record CreatePurchaseInvoiceResponse(int Id, string Number);

public sealed class CreatePurchaseInvoiceHandler(
    AppDbContext db, ICurrentUser user, BusinessClock clock, StockPostingService stock)
{
    public async Task<CreatePurchaseInvoiceResponse> Handle(
        CreatePurchaseInvoiceRequest req, CancellationToken ct)
    {
        // 1. idempotency  2. 24h rule  3. insert  4. stock.Post(...)  5. commit
        throw new NotImplementedException();
    }
}
```

```csharp
// Erp.Api/Endpoints/WarehouseEndpoints.cs
var g = app.MapGroup("/api/warehouse").RequireAuthorization();

g.MapPost("/purchase-invoices",
    async (CreatePurchaseInvoiceRequest req, CreatePurchaseInvoiceHandler h, CancellationToken ct) =>
    {
        var result = await h.Handle(req, ct);
        return Results.Created($"/api/warehouse/purchase-invoices/{result.Id}", result);
    })
 .RequirePermission("warehouse.purchase.create");
```

---

## 6. Technology list / قائمة التقنيات والحزم

### Backend NuGet packages / حزم NuGet للخلفية

| Package | Purpose (EN) | الغرض (AR) | Phase |
|---|---|---|---|
| `Microsoft.EntityFrameworkCore.SqlServer` | ORM | أداة ربط قاعدة البيانات | 0 |
| `Microsoft.EntityFrameworkCore.Design` + `dotnet-ef` | Migrations | ترحيلات قاعدة البيانات | 0 |
| `Microsoft.AspNetCore.OpenApi` + `Scalar.AspNetCore` | OpenAPI docs & test UI | توثيق وواجهة اختبار OpenAPI | 0 |
| `Serilog.AspNetCore` (+ File sink) | File/console logging | تسجيل السجلات في الملفات والكونسول | 0 |
| `xunit` | Unit tests | اختبارات الوحدة | 0 |
| `Microsoft.AspNetCore.Authentication.JwtBearer` | Validate Firebase JWTs | التحقق من توكنات Firebase JWT | 1 |
| `FirebaseAdmin` | Create/disable users from CFO screen | إنشاء وتعطيل المستخدمين من شاشة المدير المالي | 1 |
| `ClosedXML` | Excel import/export (RTL support) | استيراد وتصدير ملفات الإكسل (بدعم RTL) | 2 |
| `QuestPDF` | PDF reports | توليد تقارير PDF | 4 |
| `Microsoft.Extensions.AI` + Gemini provider | AI agent | الوكيل الذكي | 5 |

- **Built into .NET 10 (EN):** DI, Minimal APIs, `IMemoryCache`, SignalR, `BackgroundService` + `PeriodicTimer`, `TimeProvider`, `AddValidation()`, ProblemDetails, rate limiting, health checks.
- **مدمج في `.NET 10` دون تثبيت (AR):** حقن التبعيات (DI)، `Minimal APIs`، `IMemoryCache`، `SignalR`، `BackgroundService` + `PeriodicTimer`، `TimeProvider`، `AddValidation()`، `ProblemDetails`، تحديد المعدل (Rate Limiting)، وفحوصات الصحة (Health Checks).

- **Frontend (EN/AR):** React 19, Vite, TypeScript, React Router, TanStack Query, Firebase JS SDK, `openapi-typescript` + `openapi-fetch`, `vite-plugin-pwa`, Dexie.js (Milestone 7).

- **Deliberately NOT used — ADR-0003 (EN):** MediatR, Generic Repository / UoW, AutoMapper, FluentValidation, Redis, Hangfire/Quartz, message buses/Outbox, `Result<T>` libraries, Clean Architecture 4+ projects, `TenantId`.
- **مستبعد عن قصد — ADR-0003 (AR):** `MediatR`، `Generic Repository / UoW`، `AutoMapper`، `FluentValidation`، `Redis`، `Hangfire/Quartz`، طوابير الرسائل / Outbox، مكتبات `Result<T>`، معمارية 4+ مشاريع، و`TenantId`.

---

## 7. `Program.cs` pipeline / مسار التشغيل في `Program.cs`

```csharp
var builder = WebApplication.CreateBuilder(args);

builder.Host.UseSerilog((ctx, cfg) => cfg.ReadFrom.Configuration(ctx.Configuration));
builder.Services.AddCore(builder.Configuration);          // DbContext + handlers
builder.Services.AddFirebaseAuth(builder.Configuration);  // JwtBearer (Phase 1)
builder.Services.AddAuthorization();
builder.Services.AddScoped<ICurrentUser, CurrentUser>();
builder.Services.AddMemoryCache();
builder.Services.AddValidation();
builder.Services.AddProblemDetails();
builder.Services.AddExceptionHandler<GlobalExceptionHandler>();
builder.Services.AddOpenApi();
// builder.Services.AddSignalR();                         // Add when ~30s polling isn't enough
builder.Services.AddCors(o => o.AddDefaultPolicy(p =>
    p.WithOrigins(builder.Configuration["FrontendUrl"]!).AllowAnyHeader().AllowAnyMethod().AllowCredentials()));

var app = builder.Build();

app.UseExceptionHandler();     // 1. catch everything
app.UseCors();                 // 2.
app.UseAuthentication();       // 3. who are you?
app.UseAuthorization();        // 4. are you allowed?
if (app.Environment.IsDevelopment()) { app.MapOpenApi(); app.MapScalarApiReference(); }

app.MapWarehouseEndpoints();
// ... other feature endpoint groups
// app.MapHub<NotificationsHub>("/hubs/notifications");   // Add with SignalR
app.Run();
```

---

## 8. Technical checklist for resale & UI swaps / القائمة التقنية لإعادة البيع وتبديل الواجهة

### English (EN)
- **One backend codebase:** customer variations live in `SystemSettings` or feature flags, never a git fork.
- **Zero hardcoded customer data:** thresholds (7%, 24h), currency, decimals, company name/logo/address (including QuestPDF headers), and entity labels all come from `SystemSettings`.
- **Additive API contract:** once multiple UIs exist, add fields—never rename or remove existing ones. OpenAPI generation in `@erp/sdk` catches breaking changes at compile time.
- **First-run seeder:** `DefaultDataSeeder` runs migrations and seeds `SystemSettings` and base measurement units in Milestone 1 (adding default roles and initial **CFO** allowlist in Milestone 2) on an empty DB.
- **Isolated per-customer deploy:** copy `deploy/customer-template/`, supply a new Firebase project, Gemini key, domain, and Docker secrets, then run `docker compose up`.

### العربية (AR)
- **كود خلفية واحد:** اختلافات العملاء تعيش في `SystemSettings` أو مفاتيح الميزات، وليس في نسخة Git منفصلة (Fork).
- **صفر قيم عملاء ثابتة في الكود:** العتبات (`7%`، `24h`)، العملة، الخانات العشرية، اسم/شعار/عنوان المنشأة (بما في ذلك ترويسة QuestPDF)، ومسميات الكيانات تأتي كلها من `SystemSettings`.
- **عقد API توسعي فقط (Additive):** بمجرد وجود أكثر من واجهة، أضف حقولاً جديدة فقط ولا تغيّر أسماء أو تحذف حقولاً قائمة. توليد OpenAPI في `@erp/sdk` يكشف أي كسر للعقد وقت الترجمة.
- **الزرع الأولي التلقائي:** يطبّق `DefaultDataSeeder` الـ Migrations ويزرع `SystemSettings` والوحدات الأساسية في المرحلة 1 (ويُضاف زرع الأدوار الافتراضية وحساب **المدير المالي** الأولي في المرحلة 2) على قاعدة فارغة.
- **نشر معزول لكل عميل:** انسخ `deploy/customer-template/`، زوّده بمشروع Firebase ومفتاح Gemini ونطاق وDocker Secrets جديدة، ثم شغّل `docker compose up`.

---

## 9. Build order (first two weeks) / ترتيب البناء (أول أسبوعين)

### English (EN)
1. `git init`, create `backend/` (`Erp.slnx`, `Erp.Core`, `Erp.Api`, `Erp.Tests`).
2. Start local SQL Server Docker container; create `AppDbContext`, `SystemSettings`, and `Unit` entities; run first migration.
3. Wire `Program.cs` (local dev port `http://localhost:5000`, `/openapi/v1.json`, `GlobalExceptionHandler` with `ProblemDetails` `detail` + `extensions.code` + `errors`, Serilog, Scalar, shared `Idempotency-Key` / `X-Client-Created-At` header filter) and Milestone 1 endpoints: `GET /api/settings/bootstrap` (`SystemSettings` + `serverTimeUtc`), `GET /api/units` (`id, name, symbol, isActive`), and `POST /api/units` (`name, symbol` → `201`).
4. Add Firebase JWT auth + `ICurrentUser` and protect the endpoint.
5. Add Roles/Permissions, `PermissionService` + `IMemoryCache`, and `.RequirePermission()`.
6. Add `AuditLog` in `SaveChangesAsync`.
7. Build Items → Purchase Invoice → Stock Movements → WAC, starting with `WacCalculatorTests`.

### العربية (AR)
1. تهيئة المستودع وإنشاء `backend/` (`Erp.slnx`، `Erp.Core`، `Erp.Api`، `Erp.Tests`).
2. تشغيل حاوية SQL Server المحلية؛ إنشاء `AppDbContext` وكيانات `SystemSettings` و`Unit`؛ وتنفيذ أول Migration.
3. ربط `Program.cs` (منفذ التطوير المحلي `http://localhost:5000`، ملف العقد `/openapi/v1.json`، معالج الأخطاء بصيغة `ProblemDetails` بحقول `detail` و`extensions.code` و`errors`، Serilog، Scalar، وفلتر ترويستَي `Idempotency-Key` / `X-Client-Created-At`) وبناء نقاط نهاية المرحلة 1: `GET /api/settings/bootstrap` (`SystemSettings` + `serverTimeUtc`)، و`GET /api/units` (`id, name, symbol, isActive`)، و`POST /api/units` (`name, symbol` ← `201`).
4. إضافة مصادقة Firebase JWT و`ICurrentUser` وحماية نقطة النهاية.
5. إضافة الأدوار والصلاحيات، و`PermissionService` + `IMemoryCache`، و`.RequirePermission()`.
6. إضافة كتابة `AuditLog` داخل `SaveChangesAsync`.
7. بناء الأصناف ← فاتورة الشراء ← سجل الحركات المخزنية ← `WAC`، بدءاً باختبارات `WacCalculatorTests`.
