---
status: accepted
---
# `@erp/sdk` is a separate frontend package from day one
# حزمة `@erp/sdk` مستقلة للواجهة الأمامية منذ اليوم الأول

### English (EN)
All network calls, Firebase token handling, caching and the offline queue live in `frontend/packages/erp-sdk` with no UI code, and each customer UI is an app in `frontend/apps/`. We considered starting with the SDK as a folder inside the first PWA to avoid workspace tooling. We rejected that because UI swapping for resale is a core PRD goal: once page code imports internals directly, separating them later is costly. The workspace setup is a one-time cost.

### العربية (AR)
جميع طلبات الشبكة، وإدارة توكن Firebase، والتخزين المؤقت (Caching)، وطابور الأوفلاين تعيش داخل `frontend/packages/erp-sdk` بلا أي كود واجهة، وتكون واجهة كل عميل تطبيقاً مستقلاً في `frontend/apps/`. ناقشنا البدء بالـ SDK كمجلد داخل أول PWA لتفادي إعداد الـ Workspace، لكننا رفضنا ذلك لأن تبديل الواجهة لإعادة البيع هدف جوهري في الـ PRD: فبمجرد أن تستورد الصفحات تفاصيل داخلية مباشرة، يصبح فصلها لاحقاً مكلفاً جداً؛ بينما إعداد الـ Workspace كلفة تُدفع مرة واحدة فقط.
