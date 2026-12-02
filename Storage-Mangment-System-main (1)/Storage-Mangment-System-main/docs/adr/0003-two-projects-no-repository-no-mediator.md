---
status: accepted
---
# Two projects with vertical slices: no Repository, AutoMapper, MediatR or Clean-Architecture layering
# مشروعان بنمط الشرائح العمودية: بلا Repository أو AutoMapper أو MediatR أو طبقات Clean Architecture

### English (EN)
The backend is `Erp.Core` (feature folders, with handlers that use `AppDbContext` directly) plus `Erp.Api` (Minimal API endpoints, auth, SignalR), and `Erp.Tests`. With 5–10 users and a small team new to ASP.NET Core, the usual enterprise layers (Generic Repository/UoW, AutoMapper, MediatR, FluentValidation, Result types, 4+ projects) would add indirection without solving a real problem. `DbContext` already is a unit of work. Do not "fix" this by adding those layers unless a concrete pain appears, and record that decision in a new ADR if it does.

### العربية (AR)
تتكون الخلفية من مشروعين فقط: `Erp.Core` (مجلدات ميزات تضم Handlers تستخدم `AppDbContext` مباشرة) و`Erp.Api` (نقاط نهاية Minimal APIs، المصادقة، SignalR)، بالإضافة إلى `Erp.Tests`. مع 5–10 مستخدمين وفريق صغير جديد على ASP.NET Core، فإن الطبقات المؤسسية المعتادة (`Generic Repository/UoW`، `AutoMapper`، `MediatR`، `FluentValidation`، أنواع `Result`، أو 4+ مشاريع) ستضيف تعقيداً ووساطات زائدة دون حل مشكلة حقيقية؛ فـ `DbContext` هو أصلاً Unit of Work. يُمنع «إصلاح» هذا القرار بإضافة تلك الطبقات ما لم تظهر مشكلة واقعية ملموسة، وعندها يجب توثيق القرار في ADR جديد.
