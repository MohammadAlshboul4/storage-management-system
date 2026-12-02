---
status: accepted
---
# Locked UI patterns inside each app; no shared `@erp/ui` package or Storybook
# قوالب واجهة مقفلة داخل كل تطبيق؛ بلا حزمة `@erp/ui` مشتركة أو Storybook

### English (EN)
The `frontend/` pnpm workspace has only two packages: `@erp/sdk` (headless client, auth, cache options, offline outbox — ADR-0005) and `apps/qasr-pwa`. Inside `qasr-pwa`, ~14 RTL-tuned Shadcn/Radix primitives and 6 repeatable ERP page patterns live in `src/ui/`, while customer colors, fonts, and logo live in `src/brand/`. Feature screens under `src/features/` must compose `src/ui/` patterns; ESLint and Knip block raw `<button>`/`<input>`/`<table>`, ad-hoc `animate-pulse` skeletons, and hardcoded palette classes in features, and a dev-only `/dev/ui-kit` route replaces Storybook. We rejected a third `@erp/ui` package because resale promises a 100% swappable UI—coupling future customer apps to one component library defeats that goal, while re-skinning the first layout only needs `src/brand/` and `SystemSettings`. Extract a shared UI package only if two distinct apps genuinely need identical widgets.

### العربية (AR)
تضم مساحة عمل `frontend/` (عبر `pnpm`) حزمتين فقط: `@erp/sdk` (عميل الشبكة والمصادقة وخيارات الكاش وطابور الأوفلاين بلا أي كود واجهة — ADR-0005) وتطبيق `apps/qasr-pwa`. داخل `qasr-pwa`، تعيش نحو 14 لبنة أساسية من Shadcn/Radix مضبوطة للعربية `RTL` واللمس مع 6 قوالب شاشات قياسية للـ ERP داخل `src/ui/`، بينما تقتصر هوية العميل (الألوان والخطوط والشعار) على `src/brand/`. تلتزم شاشات الميزات في `src/features/` بتركيب قوالب `src/ui/` حصراً؛ حيث يمنع `ESLint` و`Knip` استخدام وسوم `<button>`/`<input>`/`<table>` الخام أو سكيليتون `animate-pulse` العشوائي أو ألوان Tailwind الثابتة داخل الميزات، ويحل مسار `/dev/ui-kit` (في بيئة التطوير فقط) محل Storybook الثقيل. رفضنا إنشاء حزمة ثالثة `@erp/ui` لأن وعد إعادة البيع يقوم على قابلية استبدال الواجهة بنسبة 100%، وربط تطبيقات العملاء المستقبليين بمكتبة مكونات واحدة يهدم هذا الهدف؛ في حين أن تغيير الهوية البصرية لنفس التخطيط لا يحتاج سوى `src/brand/` و`SystemSettings`. لا تُستخرج حزمة واجهة مشتركة إلا إذا احتاج تطبيقان مختلفان فعلاً لنفس المكونات.
