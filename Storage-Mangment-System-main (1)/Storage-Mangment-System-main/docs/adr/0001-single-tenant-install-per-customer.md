---
status: accepted
---
# One standalone install per customer (no multi-tenancy)
# نسخة مستقلة لكل عميل (بلا تعدد مستأجرين)

### English (EN)
The system is sold once to each customer and deployed as its own Docker stack: its own database, Firebase project and secrets. So there is no `TenantId` and no shared hosting. This keeps the schema and the queries simple for a 5–10 user business. The cost is that each customer is upgraded separately, which is acceptable at this sales volume. Customer differences go into **SystemSettings** or feature flags, never into a per-customer copy of the code.

### العربية (AR)
يُباع النظام مرة واحدة لكل عميل ويُنشر كحزمة Docker مستقلة بالكامل: قاعدة بيانات خاصة، ومشروع Firebase مستقل، وأسرار مستقلة. لذلك لا يوجد `TenantId` ولا استضافة مشتركة. يُبقي هذا القرار مخطط قاعدة البيانات والاستعلامات بسيطة جداً لمنشأة فيها 5–10 مستخدمين. الكلفة الوحيدة هي ترقية كل عميل بشكل منفصل، وهو أمر مقبول تماماً بهذا الحجم من المبيعات. تُحفظ اختلافات العملاء في **SystemSettings** أو مفاتيح الميزات (Feature Flags)، ولا تُنشأ أبداً نسخة كود (Fork) منفصلة لكل عميل.
