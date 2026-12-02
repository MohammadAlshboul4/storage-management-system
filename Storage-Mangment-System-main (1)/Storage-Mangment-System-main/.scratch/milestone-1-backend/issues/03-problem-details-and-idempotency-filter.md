Status: done

# 03: Unified Arabic `ProblemDetails` & Shared `Idempotency-Key` Filter / أخطاء ProblemDetails العربية وفلتر عدم التكرار

**Blocked by / تعتمد على:** `01: Solution Bootstrap, Environment Isolation & OpenAPI Smoke`

## What to build / المطلوب بناؤه

### English (EN)
One `GlobalExceptionHandler` translating `BusinessRuleException` and validation errors into unified RFC 9457 `ProblemDetails` (Arabic `detail`, stable `extensions.code`, and `.NET 10` `errors` on `400`) without leaking stack traces, plus the `IdempotencyRecords` migration and a single shared `IEndpointFilter` enforcing `Idempotency-Key` (GUID) and `X-Client-Created-At` (UTC ISO-8601) HTTP headers on all write endpoints and replaying cached responses on duplicate keys.

### العربية (AR)
معالج أخطاء عام واحد (`GlobalExceptionHandler`) يحوّل `BusinessRuleException` وأخطاء التحقق إلى صيغة `ProblemDetails` موحدة (`detail` عربي، `extensions.code` ثابت، و`errors` عند `400`) دون تسريب تفاصيل داخلية، بالإضافة إلى ترحيل `IdempotencyRecords` وفلتر `IEndpointFilter` موحد يفرض ترويستَي `Idempotency-Key` (GUID) و`X-Client-Created-At` (UTC ISO-8601) على جميع نقاط الكتابة ويعيد الاستجابة المخبأة عند التكرار.

## Acceptance criteria / معايير القبول

### English (EN)
- [x] `BusinessRuleException` maps cleanly to `400`/`409` RFC 9457 `ProblemDetails` carrying Arabic `detail` and `ProblemDetails.Extensions["code"]` (serialized as top-level JSON `"code"`), validation errors map to `400` with `code = "VALIDATION_ERROR"` and `errors`, and unexpected exceptions return `500` with a safe Arabic message and log full details via Serilog.
- [x] EF Core migration creates `IdempotencyRecords` with Clustered `BIGINT IDENTITY` PK and Non-Clustered Unique Index on `IdempotencyKey` storing `RequestPath`, `HttpMethod`, `ClientCreatedAtUtc`, status code, and nullable `ResponseBodyJson`. *(Migration `20261202073930_AddIdempotencyRecords` verified via `has-pending-model-changes` and applied cleanly to live Docker SQL Server `ErpDev` via `dotnet ef database update`.)*
- [x] Shared write-header filter validates `Idempotency-Key` via `Guid.TryParse` (accepting UUID v4 & v7; rejecting missing/invalid with `400` `code = "INVALID_IDEMPOTENCY_KEY"`) and validates `X-Client-Created-At` ISO-8601 UTC timestamp (rejecting missing/invalid with `400` `code = "INVALID_CLIENT_TIMESTAMP"`), matching MSW behavior identically.
- [x] HTTP integration tests prove that re-sending a write request with the same `Idempotency-Key` on the same route returns the original status code and body without executing the handler twice, while reusing the same `Idempotency-Key` on a different route/method returns `409 Conflict` (`IDEMPOTENCY_KEY_CONFLICT`).

### العربية (AR)
- [x] يتحول `BusinessRuleException` إلى `400`/`409` `ProblemDetails` يحمل `detail` عربي و`ProblemDetails.Extensions["code"]` (يظهر كحقل `"code"` في جذر JSON وفق RFC 9457)، وتأخذ أخطاء التحقق `400` مع `VALIDATION_ERROR` وحقل `errors`، بينما ترجع الأخطاء غير المتوقعة `500` برسالة عربية آمنة وتسجَّل التفاصيل في `Serilog`.
- [x] يُنشئ الـ Migration جدول `IdempotencyRecords` بمفتاح متجمع `BIGINT IDENTITY` وفهرس فريد غير متجمع على `IdempotencyKey` لحفظ المسار والطريقة و`ClientCreatedAtUtc` وكود الحالة و`ResponseBodyJson` القابل للـ `NULL`. *(تم التحقق من الـ Migration `20261202073930_AddIdempotencyRecords` عبر `has-pending-model-changes` وتطبيقه بنجاح على حاوية SQL Server المحلية `ErpDev` عبر `dotnet ef database update`.)*
- [x] يفحص الفلتر الموحد ترويسة `Idempotency-Key` عبر `Guid.TryParse` (لدعم UUID v4 وv7؛ ويرفض النقص/الخطأ بـ `400` وكود `INVALID_IDEMPOTENCY_KEY`) ويفحص `X-Client-Created-At` بصيغة ISO-8601 UTC (يرفض النقص/الخطأ بـ `400` وكود `INVALID_CLIENT_TIMESTAMP`)، بتطابق تام مع محاكي `MSW`.
- [x] تثبت اختبارات التكامل أن تكرار نفس `Idempotency-Key` على نفس المسار يعيد الاستجابة الأصلية دون تنفيذ الـ Handler مرة ثانية، بينما إعادة استخدام نفس المفتاح على مسار مختلف ترجع `409 Conflict` (`IDEMPOTENCY_KEY_CONFLICT`).
