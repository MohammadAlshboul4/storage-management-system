---
status: accepted
---
# The Stock Movements ledger is the source of truth; item quantity and WAC are a cache
# سجل الحركات المخزنية هو مصدر الحقيقة؛ ورصيد الصنف والمتوسط المرجح (WAC) نسخة سريعة مخبأة

### English (EN)
The PRD needs the following:
- chronological WAC replay when past invoices are edited
- historical stock counts on any date
- rejecting any change that would make Main Warehouse stock negative at *any* past point

Storing only a current quantity on each item can't answer those questions. So every stock change is an append-only **Stock Movement** row (item, location, qty in base unit, unit cost, business date, source document). `Item.CurrentQty` / `Item.WacCost` are a cache, updated in the same transaction and rebuildable from the ledger. A **Period Close** limits how far back a replay can go.

### العربية (AR)
تتطلب وثيقة المتطلبات (PRD) ما يلي:
- إعادة احتساب المتوسط المرجح (`WAC`) تسلسلياً عند تعديل فواتير سابقة
- الجرد التاريخي في أي تاريخ محدد
- رفض أي تعديل يجعل رصيد المخزن الرئيسي سالباً في *أي* نقطة زمنية سابقة

الاكتفاء بتخزين الرصيد الحالي فقط على الصنف لا يستطيع الإجابة عن هذه المتطلبات. لذلك فإن كل تغير مخزني يُسجَّل كسطر **حركة مخزنية (`Stock Movement`)** للإضافة فقط (الصنف، الموقع، الكمية بالوحدة الأساسية، تكلفة الوحدة، التاريخ التجاري، المستند المصدر). أما `Item.CurrentQty` و`Item.WacCost` فهما نسخة سريعة (Cache) تُحدّث ضمن نفس المعاملة ويمكن إعادة بنائها بالكامل من السجل. ويحدّ **إقفال الفترة (`Period Close`)** أقصى عمق زمني لإعادة الاحتساب.
