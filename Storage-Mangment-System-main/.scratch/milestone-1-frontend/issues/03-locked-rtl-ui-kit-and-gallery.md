Status: done

# 03: Core RTL UI Kit, 4 Foundational Patterns & `/dev/ui-kit` / القالب البصري المقفل وشاشة الكتالوج

**Blocked by / تعتمد على:** `01: Workspace Bootstrap & Architectural Guardrails`

## What to build / المطلوب بناؤه

### English (EN)
The locked bakery-floor visual foundation in `qasr-pwa`: semantic tokens in `src/brand/tokens.css`, `IBM Plex Sans Arabic` + `IBM Plex Mono` typography, the 8 core touch-ready RTL primitives (`Button` with `isLoading`, `Input`, `Dialog`, `Sheet`, `Table`, `Badge`, `Skeleton`, `Toast`), the 4 foundational ERP patterns (`PageShell`, `DataView`, `ErpDataTable`, `FormField`), and price-mask-safe `<Money />` & `<Quantity />`, all rendered and `unslop`-audited on `/dev/ui-kit`.

### العربية (AR)
النواة البصرية المقفلة في `qasr-pwa`: متغيرات الهوية في `src/brand/tokens.css`، خطا `IBM Plex Sans Arabic` و`IBM Plex Mono`، اللبنات الـ 8 الأساسية المضبوطة للمس والعربية، القوالب الـ 4 التأسيسية (`PageShell`, `DataView`, `ErpDataTable`, `FormField`)، ومكونا `<Money />` (الآمن مع حجب الأسعار `null`) و`<Quantity />`، معروضة ومفحوصة بمهارة `unslop` داخل `/dev/ui-kit`.

## Acceptance criteria / معايير القبول

### English (EN)
- [x] `<Money />` safely renders masked (`null`) amounts as `—` (and hides masked table columns) while formatting visible JOD amounts with `tabular-nums` and `<bdi dir="ltr">` for signed values.
- [x] `<DataView />` owns the single unified loading skeleton, empty state, and retryable error state across `table`, `form`, and `cards` modes.
- [x] Touch controls meet the `52px` floor target size (`touch` variant), `Button` blocks double-clicks while `isLoading`, and `Knip` reports zero unused exports.
- [x] `/dev/ui-kit` loads only in development (`import.meta.env.DEV`) and passes the `unslop` RTL checklist (`4px` grid, zero Arabic letter-spacing, zero faux italics, logical properties only).

### العربية (AR)
- [x] يعرض `<Money />` القيم المحجوبة (`null`) كـ `—` بأمان (ويخفي أعمدة الأسعار المحجوبة) بينما ينسق المبالغ الظاهرة بـ `tabular-nums` و`<bdi dir="ltr">` للقيم الموقّعة.
- [x] يتكفل `<DataView />` وحده بحالات التحميل (السكيليتون الموحد) والفراغ والخطأ القابل لإعادة المحاولة في أنماط `table` و`form` و`cards`.
- [x] تلتزم عناصر اللمس بارتفاع `52px` (`touch`)، ويمنع `<Button />` النقر المزدوج أثناء `isLoading`، ويبلغ `Knip` عن صفر صادرات غير مستخدمة.
- [x] يعمل `/dev/ui-kit` في بيئة التطوير فقط (`import.meta.env.DEV`) ويجتاز قائمة فحص `unslop` للعربية بالكامل.
