---
status: accepted
---
# Design the schema in 3NF first, then own it with EF Core Code-First migrations
# تصميم الجداول بصيغة 3NF أولاً، ثم إدارتها عبر EF Core Code-First Migrations

### English (EN)
The team's habit is database-first: they design a 3NF schema and then build upward. We keep the design habit but make C# entities + `IEntityTypeConfiguration` the source of truth, and create the database with `dotnet ef migrations`. Reasons:
- every customer install must be able to create or upgrade its database automatically inside Docker
- the schema grows phase by phase
- re-scaffolding from an existing database would overwrite code

Use `dotnet ef migrations script` to review the generated SQL. Never edit the database by hand in SSMS.

### العربية (AR)
اعتياد الفريق هو نهج Database-First: تصميم مخطط بصيغة 3NF ثم البناء فوقه. نحافظ على عادة التصميم هذه لكننا نجعل كيانات C# مع `IEntityTypeConfiguration` هي مصدر الحقيقة، ونُنشئ قاعدة البيانات عبر `dotnet ef migrations`. الأسباب:
- يجب أن تتمكن كل نسخة عميل من إنشاء أو ترقية قاعدة بياناتها تلقائياً داخل Docker
- ينمو مخطط قاعدة البيانات مرحلةً بعد مرحلة
- إعادة توليد الكود من قاعدة قائمة (Re-scaffolding) ستكتب فوق الكود وتُتلفه

استخدم `dotnet ef migrations script` لمراجعة كود SQL المولّد. يُمنع تعديل قاعدة البيانات يدوياً عبر SSMS.
