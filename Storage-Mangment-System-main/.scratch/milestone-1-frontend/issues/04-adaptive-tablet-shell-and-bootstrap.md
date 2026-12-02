Status: done

# 04: Adaptive Tablet App Shell & `SystemSettings` Bootstrap / هيكل التابلت المتكيف وإقلاع الإعدادات

**Blocked by / تعتمد على:** `02: Typed SDK Transport, ServerClock & Contract Mocks`, `03: Core RTL UI Kit, 4 Foundational Patterns & /dev/ui-kit`

## What to build / المطلوب بناؤه

### English (EN)
Application startup flow that fetches `GET /api/settings/bootstrap` and syncs `ServerClock` via `@erp/sdk/react`, rendering the Adaptive Role-Aware `AppShell`: a collapsible right sidebar on landscape tablets/desktops (`>= 1024px`) and a touch bottom bar + slide-over sheet on portrait tablets (`< 1024px`), dynamically applying company branding, decimal precision, and entity display labels (**Workshop** / **Showroom**).

### العربية (AR)
مسار إقلاع التطبيق الفعلي الذي يجلب `GET /api/settings/bootstrap` ويزامن `ServerClock` عبر `@erp/sdk/react`، ويعرض هيكل `AppShell` المتكيف: شريط جانبي أيمن قابل للطي في الوضع العرضي (`>= 1024px`) وشريط تنقل سفلي لمسي مع قائمة منزلقة في الوضع الطولي (`< 1024px`)، مع تطبيق اسم المنشأة والخانات العشرية ومسميات الكيانات ديناميكياً.

## Acceptance criteria / معايير القبول

### English (EN)
- [x] Changing company name, currency decimals, entity labels, or feature flags in mocked `SystemSettings` updates header branding, navigation labels, and `<Money />` rounding without code edits.
- [x] Navigation switches cleanly between right collapsible sidebar (`>= 1024px`) and bottom touch bar + sheet (`< 1024px`) with zero horizontal overflow in RTL.
- [x] Navigation items filter through a permission seam ready for Milestone 2 live RBAC so restricted users only see permitted sections.
- [x] Bootstrap failure renders a clear Arabic retry screen via `<DataView />` rather than a blank page.

### العربية (AR)
- [x] ينعكس أي تعديل في `SystemSettings` (الاسم، الخانات العشرية، مسميات المشغل/المعرض، مفاتيح الميزات) فوراً على الترويسة والتنقل وتقريب `<Money />` دون تعديل الكود.
- [x] يتحول التنقل بسلاسة بين الشريط الجانبي القابل للطي (`>= 1024px`) والشريط السفلي اللمسي (`< 1024px`) دون أي انزياح أفقي في العربية.
- [x] تمر عناصر التنقل عبر طبقة صلاحيات جاهزة لربط `Live RBAC` في المرحلة 2 بحيث يرى المستخدم أقسامه المسموحة فقط.
- [x] عند تعذر الإقلاع تظهر شاشة خطأ عربية واضحة قابلة لإعادة المحاولة عبر `<DataView />` بدلاً من شاشة بيضاء.
