Status: done

# 02: `SystemSettings`, `BusinessClock` & `GET /api/settings/bootstrap` / إعدادات النظام وساعة العمل ونقطة الإقلاع

**Blocked by / تعتمد على:** `01: Solution Bootstrap, Environment Isolation & OpenAPI Smoke`

## What to build / المطلوب بناؤه

### English (EN)
The first 3NF-to-Code-First EF Core migration (`AppDbContext` + `SystemSettings` single-row table), an idempotent `DefaultDataSeeder` that populates default customer-agnostic settings on an empty database, `BusinessClock` (`TimeProvider` + `Asia/Amman` business-date & 24h **Back-Entry Window** calculation), and `GET /api/settings/bootstrap` returning `{ settings, serverTimeUtc }` for **Dev Musab**'s tablet shell and `ServerClock`.

### العربية (AR)
أول ترحيل `EF Core Migration` مبني على تصميم 3NF (`AppDbContext` + جدول `SystemSettings` بسجل إعدادات واحد)، وزارع أولي آمن للتكرار (`DefaultDataSeeder`) يملأ الإعدادات الافتراضية على قاعدة فارغة، و`BusinessClock` (`TimeProvider` + حساب التاريخ التجاري ومهلة الـ 24 ساعة بتوقيت `Asia/Amman`)، ونقطة `GET /api/settings/bootstrap` التي ترجع `{ settings, serverTimeUtc }` لهيكل التابلت و`ServerClock` لدى **Dev Musab**.

## Acceptance criteria / معايير القبول

### English (EN)
- [ ] Initial EF Core migration creates `SystemSettings` matching `database-schema-3nf.md` (`Id = 1` check constraint, `CompanyName`, nullable `CompanyAddress`, `CurrencyCode`, `CurrencyDecimals`, `WorkshopLabel`, `ShowroomLabel`, `BackEntryWindowHours`, `WasteThresholdPercent`, `FeatureFlagsJson` with `CHECK (ISJSON(FeatureFlagsJson) = 1)`, `LogoUrl`, `UpdatedAtUtc`) — applying cleanly to an empty SQL Server database. *(Migration `20261130153233_InitialSystemSettings` generated and verified via `has-pending-model-changes`; live SQL Server apply pending Docker Desktop startup: `docker compose -f backend/docker-compose.dev.yml up -d && dotnet ef database update`.)*
- [x] `DefaultDataSeeder` seeds customer-agnostic default settings (never hardcoding a specific bakery's name in C#, with `featureFlags` defaulting to `{ trayCustody: true, aiAgent: false, offline: false }`) on first run and creates zero duplicates when executed multiple times.
- [x] Unit tests (`Erp.Tests`) verify `BusinessClock` business-date conversion and 24h **Back-Entry Window** boundaries in `Asia/Amman` using an injected fake `TimeProvider`.
- [x] `GET /api/settings/bootstrap` uses `.WithName("GetBootstrapSettings")` and exact DTO schema names `BootstrapResponse` + `SystemSettingsDto` (`CompanyAddress` stays DB-only in M1 so `SystemSettingsDto` keeps the exact 9 fields in `frontend/packages/erp-sdk/openapi/m1-contract.json`, with OpenAPI configured so numeric fields emit strict JSON `number`/`integer`, never `number | string`); HTTP integration test verifies `200 OK` with seeded `settings` and UTC `serverTimeUtc`.
- [x] Uncomment the `dotnet ef migrations has-pending-model-changes` check in `.github/workflows/ci.yml`.

### العربية (AR)
- [ ] يُنشئ الـ Migration الأول جدول `SystemSettings` مطابقاً لـ `database-schema-3nf.md` (قيد `Id = 1`، اسم المنشأة، `CompanyAddress` القابل للـ `NULL`، العملة، الخانات العشرية، مسمى المشغل والمعرض، مهلة الـ 24 ساعة، نسبة الـ 7%، `FeatureFlagsJson` مع قيد `ISJSON(...) = 1`، ومسار الشعار) ويُطبَّق بنجاح على قاعدة SQL Server فارغة. *(تم توليد الـ Migration والتحقق من تطابق الموديل؛ يبقى التطبيق الفعلي على SQL Server بانتظار تشغيل Docker Desktop وتنفيذ `dotnet ef database update`.)*
- [x] يزرع `DefaultDataSeeder` إعدادات افتراضية عامة غير مرتبطة بعميل محدد (مع مفاتيح `{ trayCustody: true, aiAgent: false, offline: false }`) عند التشغيل الأول دون أي تكرار عند إعادة التشغيل.
- [x] تثبت اختبارات الوحدة دقة `BusinessClock` في حساب التاريخ التجاري وحدود الـ 24 ساعة بتوقيت `Asia/Amman` عبر `TimeProvider` وهمي.
- [x] تستخدم نقطة `GET /api/settings/bootstrap` الاسم `.WithName("GetBootstrapSettings")` وأسماء السجلات الحرفية `BootstrapResponse` و`SystemSettingsDto` (يبقى `CompanyAddress` في القاعدة فقط بالمرحلة 1 لتبقى حقول `SystemSettingsDto` التسعة مطابقة لـ `m1-contract.json`، مع ضبط OpenAPI لإخراج الأرقام كـ `number`/`integer` صريح دون `number | string`)؛ ويثبت اختبار التكامل عودة `200 OK` مع `settings` و`serverTimeUtc`.
- [x] فك تعليق فحص `dotnet ef migrations has-pending-model-changes` في `.github/workflows/ci.yml`.
