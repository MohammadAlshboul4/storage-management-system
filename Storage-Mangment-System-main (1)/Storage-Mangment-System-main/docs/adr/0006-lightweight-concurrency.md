---
status: accepted
---
# Lightweight concurrency: idempotency keys, UPDLOCK on stock posting, rowversion on editable documents
# تزامن خفيف: مفاتيح عدم التكرار، وقفل UPDLOCK عند ترحيل المخزون، وrowversion للمستندات القابلة للتعديل

### English (EN)
With at most about 2 users active at once, the realistic conflicts are double-submits, retries and offline re-syncs, not simultaneous edits. So:
- every write carries an `IdempotencyKey` with a unique index
- stock posting locks the item row with `UPDLOCK, ROWLOCK` inside the transaction
- only editable document headers (invoices, BOM) carry a `rowversion`, and a conflict becomes a 409 telling the user to "refresh"

We don't use Serializable isolation everywhere, distributed locks, Redis or an outbox. Revisit only if the user count grows significantly.

### العربية (AR)
مع وجود مستخدمَين نشطَين كحد أقصى في نفس اللحظة، فإن التعارضات الواقعية ناتجة عن النقر المزدوج وإعادة المحاولة ومزامنة الأوفلاين، وليست تعديلات متزامنة كثيفة. لذلك:
- يحمل كل طلب كتابة مفتاح `IdempotencyKey` بفهرس فريد
- يقفل ترحيل المخزون صف الصنف باستخدام `UPDLOCK, ROWLOCK` داخل المعاملة
- تحمل رؤوس المستندات القابلة للتعديل فقط (الفواتير، الوصفات) عمود `rowversion`، وعند التعارض يرجع الخطأ `409` ليطلب من المستخدم «تحديث الصفحة»

لا نستخدم عزل `Serializable` في كل مكان، ولا أقفالاً موزعة، ولا Redis، ولا نمط Outbox. يُعاد النظر في ذلك فقط إذا زاد عدد المستخدمين بشكل كبير.
