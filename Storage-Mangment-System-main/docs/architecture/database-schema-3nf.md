# Living 3NF Database Schema (Incremental by Milestone)
# مخطط قاعدة البيانات الحي بصيغة 3NF (تدريجي حسب كل مرحلة)

> **Workflow rule (EN — ADR-0002):** At the start of every milestone (before writing C# entities or running `dotnet ef migrations add`), design that milestone's new tables here in **3NF** (columns, SQL Server types, PK/FK, unique indexes, constraints), review with **Dev Bilal**, then translate to Code-First entities and verify the EF Core migration applies cleanly on Docker SQL Server (`backend/docker-compose.dev.yml`).
>
> **قاعدة العمل (AR — ADR-0002):** عند بداية كل مرحلة (قبل كتابة أي كيان C# أو تشغيل `dotnet ef migrations add`)، صمّم جداول تلك المرحلة هنا بصيغة **3NF** (الأعمدة، أنواع SQL Server، المفاتيح الأساسية والأجنبية، الفهارس الفريدة، والقيود)، وراجعها مع **Dev Bilal**، ثم حوّلها لكيانات Code-First وتأكد من تطبيق الـ Migration بنجاح على حاوية SQL Server (`backend/docker-compose.dev.yml`).

---

## Milestone 1 — Foundation (`SystemSettings`, `Units`, `IdempotencyRecords`)
## المرحلة 1 — التأسيس (`SystemSettings`، `Units`، `IdempotencyRecords`)

```mermaid
erDiagram
    SystemSettings {
        int Id PK "Always 1 (single-row config)"
        nvarchar_200 CompanyName
        nvarchar_300 CompanyAddress "Nullable (PDF headers)"
        nvarchar_10 CurrencyCode "Default JOD"
        tinyint CurrencyDecimals "Default 3"
        nvarchar_100 WorkshopLabel "Default مشغل"
        nvarchar_100 ShowroomLabel "Default معرض"
        int BackEntryWindowHours "Default 24"
        decimal_5_2 WasteThresholdPercent "Default 7.00"
        nvarchar_max FeatureFlagsJson "CHECK ISJSON = 1"
        nvarchar_500 LogoUrl "Nullable"
        datetime2 UpdatedAtUtc
    }

    Units {
        int Id PK "IDENTITY(1,1)"
        nvarchar_100 Name "Non-empty display name"
        nvarchar_100 NormalizedName UK "Unique folded Arabic name"
        nvarchar_20 Symbol "Non-empty e.g. كغ"
        bit IsActive "Default 1"
        datetime2 CreatedAtUtc
    }

    IdempotencyRecords {
        bigint Id PK "IDENTITY(1,1) Clustered"
        uniqueidentifier IdempotencyKey UK "Unique header GUID"
        nvarchar_200 RequestPath
        nvarchar_10 HttpMethod
        datetime2 ClientCreatedAtUtc "From X-Client-Created-At"
        int StatusCode "Cached HTTP status"
        nvarchar_max ResponseBodyJson "Nullable cached JSON"
        datetime2 CreatedAtUtc
    }
```

### 1. `SystemSettings` (Single-Row Configuration) / جدول إعدادات النظام (سجل واحد)

#### English (EN)
- **3NF rationale:** Holds global customer-level configuration (`Id = 1` enforced by `CHECK (Id = 1)`). Zero customer-specific constants exist in C# or TypeScript code (ADR-0001). `FeatureFlagsJson` is intentionally kept as one validated JSON object (`CHECK (ISJSON(FeatureFlagsJson) = 1)`) on this single-row table so new customer-specific flags never require extra SQL migrations.
- **Columns & types:**
  - `Id` `INT PRIMARY KEY` (`CHECK (Id = 1)`, not identity)
  - `CompanyName` `NVARCHAR(200) NOT NULL`
  - `CompanyAddress` `NVARCHAR(300) NULL` (used in `QuestPDF` report headers per `PRD.md` Section 2.3)
  - `CurrencyCode` `NVARCHAR(10) NOT NULL` (default `'JOD'`)
  - `CurrencyDecimals` `TINYINT NOT NULL` (default `3`, `CHECK (CurrencyDecimals BETWEEN 0 AND 4)`)
  - `WorkshopLabel` `NVARCHAR(100) NOT NULL` (default `N'مشغل'`)
  - `ShowroomLabel` `NVARCHAR(100) NOT NULL` (default `N'معرض'`)
  - `BackEntryWindowHours` `INT NOT NULL` (default `24`, `CHECK (BackEntryWindowHours > 0)`)
  - `WasteThresholdPercent` `DECIMAL(5,2) NOT NULL` (default `7.00`, `CHECK (WasteThresholdPercent >= 0 AND WasteThresholdPercent <= 100)`)
  - `FeatureFlagsJson` `NVARCHAR(MAX) NOT NULL` (default `'{}'`, `CHECK (ISJSON(FeatureFlagsJson) = 1)`)
  - `LogoUrl` `NVARCHAR(500) NULL`
  - `UpdatedAtUtc` `DATETIME2 NOT NULL`
- **API contract alignment:** Directly backs `GET /api/settings/bootstrap` (`{ settings, serverTimeUtc }`).

#### العربية (AR)
- **مبرر الـ 3NF:** يحفظ إعدادات المنشأة العامة في صف واحد محكوم بـ `CHECK (Id = 1)` دون أي قيم ثابتة للعميل داخل الكود (ADR-0001). أُبقي `FeatureFlagsJson` كعمود JSON واحد محمي بقيد `CHECK (ISJSON(FeatureFlagsJson) = 1)` لأن الجدول من صف واحد وحتى لا تتطلب مفاتيح العملاء المستقبليين ترحيلات إضافية.
- **الأعمدة والأنواع:** `Id` (مفتاح أساسي = 1)، `CompanyName`، `CompanyAddress` (`NULL` لترويسة تقارير `QuestPDF` وفق القسم 2.3 في `PRD.md`)، `CurrencyCode` (`JOD`)، `CurrencyDecimals` (`3`)، `WorkshopLabel` (`مشغل`)، `ShowroomLabel` (`معرض`)، `BackEntryWindowHours` (`24`)، `WasteThresholdPercent` (`7.00`)، `FeatureFlagsJson` (`CHECK ISJSON = 1`)، `LogoUrl`، و`UpdatedAtUtc`.
- **توافق العقد:** يغذي مباشرة نقطة `GET /api/settings/bootstrap` (`{ settings, serverTimeUtc }`).

---

### 2. `Units` (Measurement Units) / جدول وحدات القياس

#### English (EN)
- **3NF rationale:** Atomic measurement unit reference table referenced later by `Items.BaseUnitId` and `ItemPurchaseUnits.UnitId` (Milestone 3). `NormalizedName` is always computed deterministically from `Name` in C# before save so SQL Server can enforce Arabic duplicate prevention at the engine level.
- **Columns & types:**
  - `Id` `INT IDENTITY(1,1) PRIMARY KEY`
  - `Name` `NVARCHAR(100) NOT NULL` (`CHECK (LEN(LTRIM(RTRIM(Name))) > 0)`)
  - `NormalizedName` `NVARCHAR(100) NOT NULL` — **Unique Index `UX_Units_NormalizedName`** (prevents Arabic variants such as `أ/إ/آ`, `ة/ه`, `ى/ي`, diacritics, and extra whitespace from creating duplicates → `409 DUPLICATE_NAME`)
  - `Symbol` `NVARCHAR(20) NOT NULL` (`CHECK (LEN(LTRIM(RTRIM(Symbol))) > 0)`)
  - `IsActive` `BIT NOT NULL DEFAULT 1`
  - `CreatedAtUtc` `DATETIME2 NOT NULL`
- **API contract alignment:** Directly backs `GET /api/units` and `POST /api/units` (`{ id, name, symbol, isActive }`).

#### العربية (AR)
- **مبرر الـ 3NF:** جدول مرجعي ذري لوحدات القياس ترتبط به لاحقاً `Items.BaseUnitId` و`ItemPurchaseUnits.UnitId` في المرحلة 3. يُحسب `NormalizedName` دائماً داخل الكود من `Name` قبل الحفظ لتمكين فهرس التفرد في SQL Server.
- **الأعمدة والأنواع:** `Id` (`IDENTITY`)، `Name` (غير فارغ عبر `CHECK`)، `NormalizedName` مع **فهرس فريد `UX_Units_NormalizedName`** لمنع تكرار المتشابهات العربية (`أ/إ/آ`، `ة/ه`، `ى/ي`، التشكيل، والمسافات الزائدة ← `409 DUPLICATE_NAME`)، `Symbol` (غير فارغ عبر `CHECK`)، `IsActive`، و`CreatedAtUtc`.
- **توافق العقد:** يغذي مباشرة نقطتي `GET /api/units` و`POST /api/units`.

---

### 3. `IdempotencyRecords` (Write Deduplication — ADR-0006) / سجل عدم تكرار الكتابة

#### English (EN)
- **3NF rationale:** Independent write-deduplication log in BCNF/3NF. Uses `Id BIGINT IDENTITY(1,1)` as the **Clustered Primary Key** (avoiding B-tree page splits from random browser UUID v4 values) and a **Non-Clustered Unique Index** on `IdempotencyKey`. Replay checks verify `HttpMethod` + `RequestPath` match the stored record (returning `409 IDEMPOTENCY_KEY_CONFLICT` if the same key is misused on another route).
- **Columns & types:**
  - `Id` `BIGINT IDENTITY(1,1) PRIMARY KEY` (Clustered)
  - `IdempotencyKey` `UNIQUEIDENTIFIER NOT NULL` — **Unique Index `UX_IdempotencyRecords_Key`** (Non-Clustered)
  - `RequestPath` `NVARCHAR(200) NOT NULL`
  - `HttpMethod` `NVARCHAR(10) NOT NULL`
  - `ClientCreatedAtUtc` `DATETIME2 NOT NULL` (captured from `X-Client-Created-At` HTTP header)
  - `StatusCode` `INT NOT NULL`
  - `ResponseBodyJson` `NVARCHAR(MAX) NULL` (nullable to support empty-body responses such as `204 No Content`)
  - `CreatedAtUtc` `DATETIME2 NOT NULL`

#### العربية (AR)
- **مبرر الـ 3NF:** سجل مستقل لمنع تكرار طلبات الكتابة بصيغة BCNF/3NF. يستخدم `Id BIGINT IDENTITY(1,1)` كمفتاح أساسي متجمع (**Clustered PK**) لمنع تفتت الصفحات الناتج عن عشوائية `UUID v4`، مع فهرس فريد غير متجمع على `IdempotencyKey`. يتحقق فلتر الإعادة من تطابق `HttpMethod` و`RequestPath` (ويرجع `409 IDEMPOTENCY_KEY_CONFLICT` إذا أُعيد استخدام المفتاح على مسار آخر).
- **الأعمدة والأنواع:** `Id` (`BIGINT IDENTITY` متجمع)، `IdempotencyKey` (`UNIQUEIDENTIFIER` بفهرس فريد `UX_IdempotencyRecords_Key`)، `RequestPath`، `HttpMethod`، `ClientCreatedAtUtc` (من ترويسة `X-Client-Created-At`)، `StatusCode`، `ResponseBodyJson` (`NULL` لدعم الاستجابات الفارغة مثل `204`)، و`CreatedAtUtc`.

---

## Upcoming Milestones (Designed Just-in-Time) / المراحل القادمة (تُصمَّم عند دخول كل مرحلة)

- **Milestone 2 (Governance):** `Users`, `Roles`, `Permissions`, `RolePermissions`, `UserPermissionOverrides`, `Places`, `ApprovalRequests`, `Notifications`, `PeriodCloses`, `AuditLogs`.
- **Milestone 3 (Main Warehouse):** `ItemCategories`, `Items`, `ItemPurchaseUnits`, `Suppliers`, `PurchaseInvoices` (`rowversion`), `PurchaseInvoiceLines`, `StockIssues`, `StockIssueLines`, `StockMovements`, `WarehouseStockCounts`.
- **Milestone 4 (Workshops & Showrooms):** `TrayTypes`, `Recipes` (`rowversion`), `RecipeLines`, `ProductionBatches`, `WorkshopCustodyBalances`, `WorkshopWasteEntries`, `WorkshopStockCounts`, `ShowroomReceipts`, `TrayMovements`.
- **Milestone 5 (Finance):** `MonthlyExpenses`, `ManualProductCosts`, `HistoricalSalesReferences`.
- **Milestone 6 (AI Agent):** `AiWalletSettings`, `AiUsageLogs`, `AiWriteProposals`.
