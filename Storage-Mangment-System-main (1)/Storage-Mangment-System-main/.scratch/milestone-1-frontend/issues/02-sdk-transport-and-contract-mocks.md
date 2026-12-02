Status: done

# 02: Typed SDK Transport, ServerClock & Contract Mocks / أنبوب النقل وساعة السيرفر ومحاكي العقد

**Blocked by / تعتمد على:** `01: Workspace Bootstrap & Architectural Guardrails`

## What to build / المطلوب بناؤه

### English (EN)
An end-to-end typed client pipeline in `@erp/sdk` and `@erp/sdk/react` backed by the agreed Milestone 1 OpenAPI contract (`GET /api/settings/bootstrap` returning `SystemSettings` + `serverTimeUtc`, and `GET`/`POST /api/units` with `id`, `name`, `symbol`, `isActive`) and MSW mocks. Every write injects `Idempotency-Key` (GUID) and `X-Client-Created-At` (UTC ISO-8601) strictly as HTTP headers, `ServerClock` computes `Asia/Amman` dates, and `.NET 10` `ProblemDetails` map to typed Arabic errors.

### العربية (AR)
دورة اتصال مطبوعة بالأنواع في `@erp/sdk` و`@erp/sdk/react` فوق عقد OpenAPI المتفق عليه مع Dev Bilal (`GET /api/settings/bootstrap` و`GET`/`POST /api/units`) ومحاكي `MSW`. تحقن كل عملية كتابة `Idempotency-Key` (GUID) و`X-Client-Created-At` (UTC ISO-8601) حصراً كـ HTTP Headers، وتحسب `ServerClock` التواريخ بتوقيت `Asia/Amman`، وتترجم `ProblemDetails` إلى أخطاء عربية موحدة.

## Acceptance criteria / معايير القبول

### English (EN)
- [x] OpenAPI type generation produces zero-error TypeScript types matching the agreed `bootstrap` and `units` contracts, shared by `@erp/sdk` and MSW handlers.
- [x] Unit tests verify every `POST`/`PUT`/`PATCH`/`DELETE` sends `Idempotency-Key` and `X-Client-Created-At` strictly as HTTP headers (never duplicated in JSON body), preserving the key across retries.
- [x] `ServerClock` syncs against `serverTimeUtc` and accurately evaluates the 24h **Back-Entry Window** in `Asia/Amman` even when the device clock is skewed.
- [x] `400` (with `.NET 10` `errors` map), `401`, `403` (evicting cached permissions), and `409` responses normalize into typed `ErpApiError` instances carrying Arabic `detail` and `extensions.code`.

### العربية (AR)
- [x] يولّد سكربت OpenAPI أنواع TypeScript بصفر أخطاء مطابقة لعقدَي `bootstrap` و`units` ومشتركة بين `@erp/sdk` و`MSW`.
- [x] تثبت اختبارات الوحدة إرسال `Idempotency-Key` و`X-Client-Created-At` كـ HTTP Headers فقط دون تكرارهما في الـ Body، مع ثبات المفتاح عند إعادة المحاولة.
- [x] تزامن `ServerClock` فرق التوقيت من `serverTimeUtc` وتحسب **مهلة الـ 24 ساعة** بدقة بتوقيت `Asia/Amman` حتى عند انحراف ساعة الجهاز.
- [x] تتحول استجابات `400` (مع حقل `errors`) و`401` و`403` (مع إبطال كاش الصلاحيات) و`409` إلى كائن `ErpApiError` يحمل `detail` العربي و`code` الثابت.
