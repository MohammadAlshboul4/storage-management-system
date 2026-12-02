Status: done

# 01: Workspace Bootstrap & Architectural Guardrails / تأسيس مساحة العمل وحراس المعمارية

**Blocked by / تعتمد على:** None (can start immediately) / لا شيء (تبدأ فوراً)

## What to build / المطلوب بناؤه

### English (EN)
A runnable two-package `pnpm` workspace (`@erp/sdk` + installable Arabic RTL `qasr-pwa`) where automated checks enforce ADR-0005 and ADR-0007 from commit one: `@erp/sdk` cannot import UI libraries, feature modules cannot render raw HTML controls/skeletons or ad-hoc palette classes, and dead/duplicate exports fail CI.

### العربية (AR)
مساحة عمل `pnpm` عاملة بحزمتين فقط (`@erp/sdk` المعزولة + تطبيق `qasr-pwa` القابل للتثبيت بالعربية `RTL`) تفرض آلياً قرارات ADR-0005 وADR-0007 منذ أول سطر: منع استيراد أي كود واجهة داخل الـ SDK، ومنع عناصر HTML الخام أو سكيليتون عشوائي داخل الميزات، وكشف التكرار والكود الميت آلياً.

## Acceptance criteria / معايير القبول

### English (EN)
- [x] Root `pnpm` scripts (`dev`, `build`, `typecheck`, `lint`, `knip`, `test`) run cleanly across `@erp/sdk` and `qasr-pwa` with strict TypeScript (`noUncheckedIndexedAccess`, zero `any`).
- [x] Core `@erp/sdk` builds with zero React/DOM/CSS dependencies, while `@erp/sdk/react` exposes the React Query bridge entry point.
- [x] Lint rules fail when `features/**` uses raw `<button>`, `<input>`, `<table>`, `animate-pulse`, or physical `left`/`right` spacing classes instead of logical RTL utilities.
- [x] `qasr-pwa` boots with `<html lang="ar" dir="rtl">` and a valid installable PWA manifest configured from brand defaults.

### العربية (AR)
- [x] تعمل أوامر الجذر في `pnpm` (`dev`, `build`, `typecheck`, `lint`, `knip`, `test`) بنجاح عبر الحزمتين بصفر أخطاء TypeScript صارم.
- [x] تُبنى نواة `@erp/sdk` بلا أي تبعية واجهة (React/DOM/CSS)، بينما يوفّر مدخل `@erp/sdk/react` جسر `TanStack Query`.
- [x] يفشل الفحص الآلي عند استخدام `<button>` أو `<input>` أو `<table>` الخام أو `animate-pulse` أو كلاسات `left`/`right` غير المنطقية داخل `features/**`.
- [x] يقلع تطبيق `qasr-pwa` بجذر عربي `<html lang="ar" dir="rtl">` وملف PWA صالح للتثبيت على التابلت.
