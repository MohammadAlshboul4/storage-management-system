Status: ready-for-agent

# 04: End-to-End `Units` Slice & Arabic Duplicate Guard / الشريحة الرأسية لوحدات القياس ومنع التكرار العربي

**Blocked by / تعتمد على:** `02: SystemSettings, BusinessClock & GET /api/settings/bootstrap`, `03: Unified Arabic ProblemDetails & Shared Idempotency-Key Filter`

## What to build / المطلوب بناؤه

### English (EN)
The first complete backend business vertical slice: `ArabicNormalizer` (`أ/إ/آ → ا`, `ة → ه`, `ى → ي`, strip diacritics & collapse whitespace), the `Units` EF Core migration with a unique index on `NormalizedName`, idempotent seeding of base measurement units, and `GET /api/units` + `POST /api/units` (`{ name, symbol }` → `201` `{ id, name, symbol, isActive }`) wired through the shared write-header filter.

### العربية (AR)
أول شريحة عمل رأسية مكتملة في الخلفية: `ArabicNormalizer` (`أ/إ/آ → ا`، `ة → ه`، `ى → ي`، إزالة التشكيل وتنظيف المسافات)، ترحيل جدول `Units` بفهرس فريد على `NormalizedName`، زرع الوحدات الأساسية دون تكرار، ونقطتا `GET /api/units` و`POST /api/units` (`{ name, symbol }` ← `201` `{ id, name, symbol, isActive }`) مربوطتان بفلتر ترويسات الكتابة الموحد.

## Acceptance criteria / معايير القبول

### English (EN)
- [ ] Unit tests verify `ArabicNormalizer` folds `أ/إ/آ`, `ة/ه`, `ى/ي`, diacritics (`tashkeel`/`tatweel`), extra spaces, and case consistently with `@erp/sdk`'s `normalizeArabic`.
- [ ] `DefaultDataSeeder` idempotently seeds the 4 base Arabic units expected by tablet E2E tests (`كيلوغرام`/`كغ`, `غرام`/`غ`, `قطعة`/`قطعة`, `كرتونة`/`كرتونة`), and `GET /api/units` (`.WithName("ListUnits")`) returns `UnitDto[]` `{ id, name, symbol, isActive }`.
- [ ] `POST /api/units` (`.WithName("CreateUnit")`, accepting `CreateUnitRequest` `{ name, symbol }`, declaring `.ProducesProblem(400)` and `.ProducesProblem(409)`) creates a unit (`201 Created` returning `UnitDto`), persists `NormalizedName`, rejects normalized Arabic duplicates with `409 Conflict` (`code = "DUPLICATE_NAME"`), and rejects invalid input with `400` (`code = "VALIDATION_ERROR"`, `errors`).
- [ ] Replaying `POST /api/units` with the same `Idempotency-Key` returns the original `201` response without creating a second row.

### العربية (AR)
- [ ] تثبت اختبارات الوحدة دقة `ArabicNormalizer` في توحيد `أ/إ/آ` و`ة/ه` و`ى/ي` وإزالة التشكيل والتطويل والمسافات بتطابق تام مع `normalizeArabic` في `@erp/sdk`.
- [ ] يزرع `DefaultDataSeeder` الوحدات الأربع الأساسية المتوقعة في اختبارات التابلت (`كيلوغرام`/`كغ`، `غرام`/`غ`، `قطعة`/`قطعة`، `كرتونة`/`كرتونة`) دون تكرار، وتُرجع `GET /api/units` (`.WithName("ListUnits")`) مصفوفة `UnitDto` `{ id, name, symbol, isActive }`.
- [ ] تُنشئ `POST /api/units` (`.WithName("CreateUnit")` بسجل `CreateUnitRequest` `{ name, symbol }` وإعلان `.ProducesProblem(400)` و`.ProducesProblem(409)`) وحدة جديدة (`201 Created` من نوع `UnitDto`)، وترفض التكرار العربي المطبّع بـ `409 Conflict` (`code = "DUPLICATE_NAME"`)، وترفض المدخلات غير الصالحة بـ `400` (`VALIDATION_ERROR` مع `errors`).
- [ ] إعادة إرسال `POST /api/units` بنفس `Idempotency-Key` ترجع نفس الـ `201` الأصلية دون إنشاء صف ثانٍ.
