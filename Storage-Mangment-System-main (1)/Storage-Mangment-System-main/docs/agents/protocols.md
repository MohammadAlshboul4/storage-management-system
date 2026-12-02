# Cross-Team Protocols, Ownership & Milestone Exit Gates
# بروتوكولات الفريق، حدود المسؤوليات، وبوابات الخروج للمراحل

> **When to read (EN):** Read this file before starting or closing any Milestone, before writing/editing specs or HTTP tickets under `.scratch/`, or before changing any business rule, team ownership split, API route, DTO schema name, or `ProblemDetails` `code`.
>
> **متى يُقرأ (AR):** اقرأ هذا الملف قبل بدء أو إغلاق أي مرحلة (`Milestone`)، أو قبل كتابة/تعديل المواصفات والتذاكر داخل `.scratch/`، أو قبل تغيير أي قاعدة عمل أو حدود مسؤوليات أو مسار API أو اسم DTO أو كود خطأ `ProblemDetails`.

---

## 1. Team & AI Agent Ownership Boundary / حدود الملكية وبناء الوكيل الذكي

### English (EN)
- **Dev Bilal** owns **Backend, Database, DevOps & Deterministic Core**:
  - `Erp.Core` 3NF schema designs & EF Core migrations, governance, Firebase JWT verification, Live RBAC & server-side price masking, stock/`WAC`/finance deterministic math, AI API key encryption (`IDataProtector`), local token-budget ledger, and `proposalToken` write confirmation + `AuditLog`.
  - Docker + Docker Secrets + Caddy deployment & daily backup automation on Contabo VPS.
- **Dev Musab** owns **Frontend & AI Agent end-to-end**:
  - `@erp/sdk` (headless TS + React hooks) and `apps/qasr-pwa` (locked RTL UI patterns, offline sync queue, tablet UX, Playwright E2E).
  - Building the **Milestone 6 AI Agent end-to-end** — server-side `Microsoft.Extensions.AI` + Gemini wiring, system prompts, read/propose tool bindings, and isolated invoice OCR inside `Erp.Core/Features/Ai` & `Erp.Api/Endpoints/AiEndpoints.cs`, calling **Dev Bilal**'s deterministic handlers and `proposalToken`/budget infrastructure so **zero AI keys ever enter the browser**.

### العربية (AR)
- يتولى **Dev Bilal** **الخلفية وقاعدة البيانات والنشر والنواة الحتمية**:
  - تصميم جداول `3NF` وترحيلات `EF Core` في `Erp.Core`، الحوكمة، التحقق من `Firebase JWT`، الصلاحيات الحية وحجب الأسعار على الخادم، المعادلات الحتمية للمخزون و`WAC` والربحية، تشفير مفتاح الـ AI (`IDataProtector`)، سجل سقف الميزانية المحلي، وتأكيد `proposalToken` + `AuditLog`، إضافة إلى `Docker + Docker Secrets + Caddy` والنسخ الاحتياطي على Contabo VPS.
- يتولى **Dev Musab** **الواجهة الأمامية وبناء الوكيل الذكي (`AI Agent`) بالكامل**:
  - بناء `@erp/sdk` وتطبيق `apps/qasr-pwa` (القوالب المقفلة RTL، طابور المزامنة أوفلاين، تجربة التابلت، واختبارات `Playwright`).
  - بناء **وكيل الذكاء الاصطناعي في المرحلة 6 بالكامل** — ربط `Microsoft.Extensions.AI` + `Gemini` على الخادم، والـ Prompts، وربط الأدوات، وقارئ الفواتير المعزول (`OCR`) داخل `Erp.Core/Features/Ai` و`Erp.Api/Endpoints/AiEndpoints.cs` باستدعاء معالجات **Dev Bilal** الحتمية وبنية الميزانية و`proposalToken` بحيث **لا يدخل أي مفتاح AI للمتصفح إطلاقاً**.

---

## 2. Single-Source-of-Truth & Anti-Contradiction Protocol / بروتوكول مصدر الحقيقة الواحد ومنع التناقض

### English (EN)
1. **Precedence hierarchy:** When documents conflict, the canonical source of truth wins in strict order:
   `PRD.md` + `docs/adr/*` (what & why) → `docs/architecture/unified-roadmap.md` + `docs/architecture/database-schema-3nf.md` + `/openapi/v1.json` (locked cross-team contracts) → `.scratch/*` specs & tickets. Never contradict a higher-tier doc silently — call conflicts out explicitly.
2. **Same-commit ripple rule:** Any change to a business rule, team ownership split, API route, DTO schema name, or `ProblemDetails` `code` MUST update `PRD.md` and `docs/architecture/unified-roadmap.md` in the **exact same Git commit**.
3. **Contract-exact tickets:** Every HTTP ticket must state exact routes, DTO schema names, `operationId`s, HTTP status codes, `ProblemDetails` `code` strings, strict JSON `number`/`integer` OpenAPI numeric output (never `number | string` unions), and exact seeded values asserted by E2E tests, matching `@erp/sdk` and MSW byte-for-byte.
4. **Milestone entry & exit sync audit:** Run a cross-document contradiction check across `AGENTS.md`, `docs/architecture/unified-roadmap.md`, `docs/architecture/database-schema-3nf.md`, and active `.scratch/milestone-N-*/` specs before starting Ticket `01` of any milestone and again at its Milestone Exit Gate.

### العربية (AR)
1. **تسلسل المرجعية الحاكمة:** عند أي تعارض بين الوثائق، تُحسم الأولوية بالترتيب الصارم:
   `PRD.md` + `docs/adr/*` (ماذا ولماذا) ← `docs/architecture/unified-roadmap.md` + `docs/architecture/database-schema-3nf.md` + `/openapi/v1.json` (العقود المشتركة المقفلة) ← مواصفات وتذاكر `.scratch/*`. يُمنع مخالفة وثيقة أعلى بصمت.
2. **قاعدة التحديث المتزامن في نفس الكوميت:** أي تعديل في قاعدة عمل أو حدود مسؤوليات أو مسار API أو اسم DTO أو كود خطأ `ProblemDetails` يجب تحديثه في `PRD.md` و`docs/architecture/unified-roadmap.md` في **نفس الكوميت تماماً**.
3. **تذاكر مطابقة حرفياً للعقد:** يجب أن تنص كل تذكرة HTTP على المسارات الدقيقة، وأسماء سجلات الـ DTO، والـ `operationId`، وأكواد HTTP، وأكواد `ProblemDetails`، وإخراج الأرقام في OpenAPI كـ `number`/`integer` صريح (بلا `number | string`)، والبيانات المزروعة المفحوصة في E2E بتطابق حرفي مع `@erp/sdk` و`MSW`.
4. **فحص التطابق عند دخول وخروج كل مرحلة:** يُجرى فحص تعارض شامل بين `AGENTS.md` و`docs/architecture/unified-roadmap.md` و`docs/architecture/database-schema-3nf.md` ومواصفات المرحلة النشطة قبل بدء التذكرة `01` لأي مرحلة وعند بوابة خروجها (`Exit Gate`).

---

## 3. Strict Milestone End-to-End Exit Gate / بوابة الخروج الشاملة لكل مرحلة

### English (EN)
Never leave Milestone `N` or start Milestone `N+1` until Milestone `N` passes its full live End-to-End Exit Gate defined in `docs/architecture/unified-roadmap.md`:
1. Clean EF Core migrations + idempotent seeding applied from scratch on an empty SQL Server 2022 container.
2. Zero-error `pnpm gen:api` in `@erp/sdk` against the live `http://localhost:5000/openapi/v1.json` endpoint, followed by zero-error `pnpm typecheck`, `pnpm lint`, and `pnpm knip`.
3. All backend (`dotnet test`, `dotnet format --verify-no-changes`, `has-pending-model-changes`) and frontend (`Vitest`) checks green.
4. Live Arabic RTL tablet Playwright E2E verification passing with `VITE_USE_MOCKS=false` against the live backend + SQL Server.
5. Status updated to `done` in `docs/architecture/unified-roadmap.md`, `AGENTS.md`, and the milestone specs/roadmaps.

### العربية (AR)
يُمنع الخروج من المرحلة `N` أو بدء المرحلة `N+1` قبل اجتياز بوابة الاختبار الشامل الحية المحددة في `docs/architecture/unified-roadmap.md`:
1. تطبيق ترحيلات `EF Core` والزرع الأولي بنجاح من الصفر على حاوية SQL Server 2022 فارغة.
2. نجاح `pnpm gen:api` في `@erp/sdk` أمام `/openapi/v1.json` الحي بصفر أخطاء، يليه نجاح `pnpm typecheck` و`pnpm lint` و`pnpm knip`.
3. خضار جميع فحوصات واختبارات الخلفية (`dotnet test`، `dotnet format --verify-no-changes`، `has-pending-model-changes`) والواجهة (`Vitest`).
4. نجاح اختبارات `Playwright` الحية على التابلت العربي RTL مع `VITE_USE_MOCKS=false` أمام الخادم وقاعدة البيانات الحقيقية.
5. تحديث حالة المرحلة إلى `done` في `docs/architecture/unified-roadmap.md` و`AGENTS.md` وملفات خارطة الطريق والمواصفات ذات الصلة.
