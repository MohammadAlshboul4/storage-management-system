Status: done

# 05: End-to-End Units Slice & RTL Tablet E2E Verification / الشريحة الرأسية لوحدات القياس واختبار التابلت

**Blocked by / تعتمد على:** `04: Adaptive Tablet App Shell & SystemSettings Bootstrap`

## What to build / المطلوب بناؤه

### English (EN)
The first complete user-facing feature slice—listing (`GET /api/units`), normalized Arabic searching, and creating measurement units (`POST /api/units` with `name`, `symbol` → `201`)—composed strictly from the locked patterns (`PageShell`, `DataView`, `ErpDataTable`, `FormField`, `Dialog`) using `TanStack Form` + `Zod`, verified end-to-end with Playwright across Arabic RTL tablet viewports against MSW.

### العربية (AR)
أول ميزة عمل حقيقية مكتملة للمستخدم — عرض وحدات القياس (`GET /api/units`)، البحث العربي المطبّع فيها، وإضافة وحدة جديدة (`POST /api/units` بـ `name` و`symbol` ← `201`) — مركّبة حصراً من القوالب المقفلة باستخدام `TanStack Form` و`Zod`، ومفحوصة آلياً عبر `Playwright` بقياسات التابلت العربي فوق `MSW`.

## Acceptance criteria / معايير القبول

### English (EN)
- [x] Normalized Arabic search (`أ/إ/آ → ا`, `ة → ه`, `ى → ي`) filters the units table instantaneously on tablet touch input.
- [x] Creating a unit validates inputs client-side with Arabic messages, disables submit while pending, sends `Idempotency-Key` + `X-Client-Created-At` headers, invalidates the units cache, and surfaces server `ProblemDetails` (`detail`, `code`, `errors`) cleanly.
- [x] `Units` feature files contain zero raw HTML controls/skeletons and pass `lint` and `knip` cleanly.
- [x] Playwright RTL E2E suite passes on both landscape (`1024×768`) and portrait (`800×1280`) tablet viewports.

### العربية (AR)
- [x] يعمل البحث العربي المطبّع (`أ/إ/آ → ا`، `ة → ه`، `ى → ي`) فورياً في جدول الوحدات على التابلت.
- [x] تتحقق شاشة الإضافة من المدخلات برسائل عربية، وتقفل الزر أثناء الإرسال، وترسل ترويستَي `Idempotency-Key` و`X-Client-Created-At`، وتحدّث الكاش وتعرض أخطاء الخادم (`detail`، `code`، `errors`) بوضوح.
- [x] تخلو ملفات ميزة `Units` تماماً من أي عناصر خام أو سكيليتون مخصص وتجتاز `lint` و`knip`.
- [x] تنجح اختبارات `Playwright` بالوضعين العرضي (`1024×768`) والطولي (`800×1280`) للتابلت العربي.
