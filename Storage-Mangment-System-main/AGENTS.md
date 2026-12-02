# Agent instructions / تعليمات الوكلاء والمطورين

**EN:** Read this file first. It is the handover point for any AI agent or new developer joining this project.

**AR:** اقرأ هذا الملف أولاً. يمثل نقطة التسليم المرجعية لأي وكيل ذكي أو مطور جديد ينضم إلى هذا المشروع.

---

## What this project is / ما هو هذا المشروع

### English (EN)
An inventory, production, and profit ERP for a bakery/sweets business. First customer: Al-Qasr Al-Sharqi (مخابز وحلويات القصر الشرقي); decision maker: the **CFO**. The system must be **resellable**: standalone install per customer, 100% swappable UI.

- **Stack:** .NET 10 (Minimal APIs + EF Core 10), SQL Server 2022 Express, React 19 PWA (Vite, TS), Firebase Auth, Gemini via `Microsoft.Extensions.AI`, Docker + Docker Secrets + Caddy on Contabo VPS.
- **Scale:** 5–10 users max, ~2 active at once. **Keep it simple.**

### العربية (AR)
نظام ERP لإدارة المخزون والإنتاج والربحية لمنشآت المخابز والحلويات. العميل الأول: مخابز وحلويات القصر الشرقي؛ صاحب القرار: **المدير المالي (CFO)**. يجب أن يكون النظام **قابلاً لإعادة البيع**: نسخة مستقلة لكل عميل، وواجهة قابلة للاستبدال بنسبة 100%.

- **البنية التقنية:** `.NET 10` (Minimal APIs + EF Core 10)، `SQL Server 2022 Express`، `React 19 PWA` (Vite, TS)، `Firebase Auth`، `Gemini` عبر `Microsoft.Extensions.AI`، و`Docker + Docker Secrets + Caddy` على Contabo VPS.
- **حجم الاستخدام:** 5–10 مستخدمين كحد أقصى، ونحو 2 متزامنين. **حافظ على البساطة دائماً.**

---

## Current status (update as work progresses) / الحالة الحالية (تُحدّث مع تقدم العمل)

### English (EN)
- 2026-11-30: **Milestone 1 in progress.**
  - **Backend (Dev Bilal):** M1-01 done (`.NET 10` solution scaffolded, isolation files, Docker SQL dev, OpenAPI smoke, and M1 3NF schema documented in `docs/architecture/database-schema-3nf.md`).
  - **Frontend (Dev Musab):** M1-01 through M1-05 **done** (`@erp/sdk`, locked RTL UI Kit + `/dev/ui-kit`, adaptive tablet `AppShell` + `SystemSettings` bootstrap, and end-to-end `Units` slice with `TanStack Form` + `Zod` + Playwright tablet RTL E2E; 28/28 Vitest + 2/2 Playwright green).
- **Roadmap & current milestone:** see `docs/architecture/unified-roadmap.md` (Milestones 1–7, 2-person split: Dev Bilal = Backend & DB, Dev Musab = Frontend & AI Agent).
- Agreed: `PRD.md` (v1.1, bilingual EN/AR), `docs/architecture/backend-blueprint.md`, `docs/architecture/frontend-blueprint.md`, and ADRs 0001–0007.
- Open questions: All Section 7 open questions in `PRD.md` are **resolved** (2026-11-30).
- Next step: Frontend M1-06 live `Erp.Api` End-to-End Exit Gate once Dev Bilal's M1 endpoints are live.

### العربية (AR)
- 2026-11-30: **المرحلة 1 (Milestone 1) قيد التنفيذ.**
  - **الخلفية (Dev Bilal):** أُنجزت التذكرة M1-01 (تأسيس حل `.NET 10`، ملفات العزل، حاوية Docker SQL، فحص OpenAPI، وتوثيق جداول 3NF للمرحلة 1 في `docs/architecture/database-schema-3nf.md`).
  - **الواجهة (Dev Musab):** أُنجزت التذاكر M1-01 حتى M1-05 بالكامل (`@erp/sdk`، القالب البصري المقفل `/dev/ui-kit`، هيكل التابلت `AppShell` وإقلاع `SystemSettings`، وشريحة `Units` الكاملة بـ `TanStack Form` + `Zod` واختبارات التابلت `Playwright`؛ 28/28 Vitest و2/2 Playwright خضراء).
- **خارطة الطريق والمرحلة الحالية:** راجع `docs/architecture/unified-roadmap.md` (المراحل 1–7، تقسيم مطورَين: Dev Bilal = الخلفية وقاعدة البيانات، Dev Musab = الواجهة والوكيل الذكي).
- المعتمد: `PRD.md` (v1.1 ثنائي اللغة EN/AR)، و`docs/architecture/backend-blueprint.md`، و`docs/architecture/frontend-blueprint.md`، والقرارات المعمارية ADRs 0001–0007.
- الأسئلة المفتوحة: جميع الأسئلة المفتوحة في القسم 7 من `PRD.md` **محسومة ومعتمدة** (2026-11-30).
- الخطوة التالية: بوابة الخروج الحية M1-06 فور جهوزية نقاط `Erp.Api` من Dev Bilal.

---

## Where things live (single source of truth) / أماكن الملفات (مصدر الحقيقة الوحيد)

### English (EN)
1. **`PRD.md`** (bilingual English & Arabic stacked by section): **what** to build (requirements, MVP scope, open questions). Keep both language blocks in sync whenever requirements change.
2. **`GLOSSARY.md`**: domain language (English ↔ Arabic). Use these canonical terms in code, tickets, and conversation.
3. **`docs/architecture/backend-blueprint.md`**: **how** to build the backend & DB (request flow, file tree, packages, resale checklist, build order).
4. **`docs/architecture/frontend-blueprint.md`**: **how** to build `@erp/sdk`, `qasr-pwa`, the 6 locked RTL patterns, offline sync, and AI UI.
5. **`docs/architecture/unified-roadmap.md`** & **`docs/architecture/database-schema-3nf.md`**: single canonical delivery roadmap (API contracts, UI pattern growth, E2E gates across Milestones 1–7) and living 3NF schema.
6. **`docs/adr/`**: **why** major choices were made. Don't silently contradict them—call conflicts out explicitly.
7. **`.scratch/<feature>/`** (created on demand): specs and tickets for the feature currently being built.
8. **`graphify-out/`** (shared project knowledge graph): check `graph.json` first when exploring codebase architecture, god nodes, or cross-file relationships; open `graph.html` directly in any browser (zero setup) for the interactive structure map.

### العربية (AR)
1. **`PRD.md`** (ثنائي اللغة إنجليزي وعربي تحت بعض لكل قسم): **ماذا** نبني (المتطلبات، نطاق الـ MVP، الأسئلة المفتوحة). حافظ على تطابق النسختين عند أي تغيير.
2. **`GLOSSARY.md`**: لغة المجال (إنجليزي ↔ عربي). استخدم هذه المصطلحات المعتمدة في الكود والتذاكر والمحادثات.
3. **`docs/architecture/backend-blueprint.md`**: **كيف** نبني الخلفية وقاعدة البيانات (مسار الطلب، شجرة الملفات، الحزم، قائمة إعادة البيع، ترتيب البناء).
4. **`docs/architecture/frontend-blueprint.md`**: **كيف** نبني `@erp/sdk` و`qasr-pwa` والقوالب الـ 6 المقفلة والأوفلاين وواجهات الـ AI.
5. **`docs/architecture/unified-roadmap.md`** و**`docs/architecture/database-schema-3nf.md`**: خارطة التسليم الوحيدة المعتمدة (عقود الـ API ونمو القوالب وبوابات E2E عبر المراحل 1–7) ومخطط 3NF الحي.
6. **`docs/adr/`**: **لماذا** اتُّخذت القرارات الكبرى. لا تخالفها بصمت — نبّه على أي تعارض بوضوح.
7. **`.scratch/<feature>/`** (تُنشأ عند الحاجة): مواصفات وتذاكر الميزة قيد التنفيذ حالياً.
8. **`graphify-out/`** (الخريطة المعرفية المشتركة للمشروع): راجع `graph.json` أولاً عند استكشاف معمارية الكود أو العقد المحورية أو العلاقات بين الملفات؛ وافتح `graph.html` مباشرة في أي متصفح (بلا أي تثبيت) لاستعراض خريطة الهيكل التفاعلية.

---

## Working with the developer / أسلوب العمل مع المطور

### English (EN)
- Background: **3-tier WinForms + ADO.NET + SQL Server**. New to Web APIs, middleware, JWT, EF Core, and Code-First.
  - Explain new concepts by mapping them to that background (see blueprint Section 1).
  - Support designing 3NF schemas first, then translating to Code-First entities (ADR-0002).
- Writes informal English; reply concisely in **English**.
- Prefer teaching with small examples over dumping large code blocks unless implementation is requested.
- **Post-ticket learning recap:** After completing every ticket, provide a concise 5–6 bullet learning summary explaining what was built and why, mapping each new concept to its `WinForms + ADO.NET + SQL Server` counterpart. Save any deep-dive `/teach` exercises under `.scratch/learning/` so they never mix with application code.
- **Context hygiene & token efficiency:**
  - Suggest opening a **New Chat** after completing and committing a ticket (before starting the next ticket), when transitioning from planning/docs to coding, or at the start of a new Milestone (project memory lives in `AGENTS.md`, `database-schema-3nf.md`, tickets, and Git).
  - Suggest **`/compact`** only mid-ticket when a conversation grows long (heavy debugging or multiple Q&As) before the current ticket is finished.
  - **Targeted reading:** At the start of a fresh chat, read only `AGENTS.md` + the active ticket (plus `database-schema-3nf.md` when touching schema); avoid loading `PRD.md`, full blueprints, or all ADRs unless a specific section is needed.
- **Model selection guidance (Antigravity Gemini 4):** Proactively suggest switching to the right model tier before starting each phase (or using **Orchestrator** mode for automatic Planner ↔ Executor routing):
  - **Planning, grilling & 3NF/architecture (`grill-me`, `grill-with-docs`, `to-spec`):** **Carbon** (major milestone/architecture decisions) or **Neon** (routine specs/tickets).
  - **Daily ticket execution (`implement`, `tdd`):** **Neon** (or **Orchestrator (Neon)**) by default; elevate to **Carbon** (or **Orchestrator (Carbon)**) only for high-risk financial/concurrency logic (e.g., `WAC` engine, `Period Close`, `Offline Sync`).
  - **Fast routine work (well-specified edits, docs, CI tweaks, `/teach`):** **Hydrogen**.
  - **Code review (`code-review`):** **Neon** for daily tickets; **Carbon** for critical tickets or Milestone Exit Gates.

### العربية (AR)
- الخلفية التقنية: **WinForms بثلاث طبقات + ADO.NET + SQL Server**. جديد نسبياً على Web APIs والـ Middleware وJWT وEF Core وCode-First.
  - اشرح المفاهيم الجديدة بربطها بتلك الخلفية (راجع القسم 1 من الـ Blueprint).
  - ادعم تصميم الجداول بصيغة 3NF أولاً ثم تحويلها إلى كيانات Code-First (ADR-0002).
- يكتب بإنجليزية غير رسمية (أو عربية)؛ أجب بإيجاز ووضوح.
- فضّل الشرح بأمثلة صغيرة على إغراق المحادثة بكتل كود ضخمة ما لم يُطلب التنفيذ مباشرة.
- **ملخص تعليمي بعد كل تذكرة:** بعد إنجاز كل تذكرة (`Ticket`)، قدّم ملخصاً تعليمياً مختصراً (5–6 نقاط) يشرح ماذا بنينا ولماذا، ويربط كل مفهوم جديد بمقابله في `WinForms + ADO.NET + SQL Server`. تُحفظ أي ملفات تعلّم عميقة من مهارة `/teach` داخل `.scratch/learning/` حتى لا تختلط بكود المشروع.
- **إدارة السياق وتوفير الـ Tokens (`Context Hygiene`):**
  - اقترح فتح **محادثة جديدة (`New Chat`)** بعد إنجاز أي تذكرة وعمل الكوميت (قبل بدء التذكرة التالية)، أو عند الانتقال من التخطيط/التوثيق إلى التنفيذ البرمجي، أو عند بدء `Milestone` جديد (ذاكرة المشروع محفوظة في `AGENTS.md` و`database-schema-3nf.md` والتذاكر وGit).
  - اقترح **`/compact`** أثناء نفس التذكرة فقط إذا طالت المحادثة (debugging طويل أو أسئلة متعددة) قبل اكتمالها.
  - **القراءة الانتقائية (`Targeted Reading`):** في بداية أي محادثة جديدة، اقرأ فقط `AGENTS.md` وملف التذكرة النشطة (و`database-schema-3nf.md` عند تعديل الجداول)، وتجنّب تحميل `PRD.md` أو كامل الـ blueprints و`ADRs` إلا عند الحاجة لقسم محدد.
- **اختيار الموديل المناسب (`Antigravity Gemini 4`):** اقترح استباقياً التبديل للموديل الأنسب قبل بدء كل مرحلة (أو استخدام وضع **Orchestrator** للتبديل التلقائي بين المخطط والمنفّذ):
  - **التخطيط والاستجواب وتصميم 3NF والمعمارية (`grill-me`، `grill-with-docs`، `to-spec`):** **Carbon** (لقرارات الـ Milestone والمعمارية الكبرى) أو **Neon** (للـ Specs والتذاكر الاعتيادية).
  - **تنفيذ التذاكر اليومية (`implement`، `tdd`):** **Neon** (أو **Orchestrator (Neon)**) افتراضياً؛ وارفع إلى **Carbon** (أو **Orchestrator (Carbon)**) فقط للتذاكر المالية/المنطقية الحساسة جداً (مثل محرك `WAC` و`Period Close` و`Offline Sync`).
  - **المهام السريعة والروتينية (تعديلات محددة تماماً، توثيق، `CI`، شرح `/teach`):** **Hydrogen**.
  - **مراجعة الكود (`code-review`):** **Neon** للتذاكر اليومية، و**Carbon** للتذاكر الحساسة أو بوابة خروج كل Milestone (`Exit Gate`).

---

## Engineering rules (non-negotiable unless a new ADR says otherwise) / القواعد الهندسية (غير قابلة للتفاوض إلا بقرار ADR جديد)

### English (EN)
- Only two backend projects plus tests: `Erp.Core`, `Erp.Api`, `Erp.Tests`.
- Only two frontend `pnpm` packages: `@erp/sdk` (headless TS + `@erp/sdk/react`, zero UI — ADR-0005) and `apps/qasr-pwa` (ADR-0007).
- **Do not add:** Generic Repository / UoW, AutoMapper, MediatR, FluentValidation, Redis, Hangfire, message buses, multi-tenancy (`TenantId`), Storybook, a third `@erp/ui` package, or extra architecture layers.
- One use case = one file in `Erp.Core/Features/<Module>/...` (request record + response record + handler class).
- Feature screens in `qasr-pwa/src/features/` compose the locked `src/ui/` patterns with logical RTL classes and `<Money />` (nullable-safe for masked prices); raw `<button>`/`<table>`/`animate-pulse` in features is forbidden.
- **Frontend structural boundaries:** Keep `qasr-pwa/src/app/` strictly for app wiring (`AppShell`, `Router`, `Providers`, `/dev/ui-kit`), placing `/login` & `/unauthorized` in `src/features/auth/` and `/dashboard` in `src/features/dashboard/`; enforce one-way dependency (`qasr-pwa → @erp/sdk`, never reverse — `@erp/sdk` tests stay self-contained and never import from `qasr-pwa/src/mocks/`); and ban physical LTR/RTL classes (`ml-*`, `mr-*`, `pl-*`, `pr-*`, `left-*`, `right-*`) across `src/features/`, `src/ui/patterns/`, and `src/ui/erp/` (allowing raw HTML primitives in `src/ui/primitives/` only).
- **Business rules, permission checks, and price masking live on the server**, never in the UI.
- Money uses `decimal` with `HasPrecision(18,3)`; WAC uses `(18,6)`. Store full precision; round only for display.
- Store times in `UTC`; compute business dates and the 24h rule in `Asia/Amman` with server time (`TimeProvider`).
- Every write request carries `Idempotency-Key` (GUID) and `X-Client-Created-At` (UTC ISO-8601) as **HTTP headers** (validated by one shared endpoint filter, not duplicated in request DTO bodies).
- **No customer-specific values in code.** Use `SystemSettings`, `src/brand/`, or deploy config.
- Schema changes only through EF Core migrations. Never hand-edit the database. At the start of every milestone, document the milestone's new 3NF tables in `docs/architecture/database-schema-3nf.md` first (ADR-0002), review them, then translate to Code-First entities and verify the EF Core migration applies cleanly on Docker SQL Server before building handlers.
- Never commit secrets or expose AI keys in browser `VITE_*` vars. Real secrets live in Docker Secrets, outside Git.
- **Backend dependency & environment isolation:** Pin the `.NET` SDK in `backend/global.json`, manage all NuGet versions centrally in `backend/Directory.Packages.props` (with package lock files), install `dotnet-ef` locally via `backend/.config/dotnet-tools.json` (`dotnet tool restore`), and run local dev/testing against Docker SQL Server (`backend/docker-compose.dev.yml`) to match Contabo production.
- **Team & AI Agent ownership boundary:** **Dev Bilal** owns Backend, Database, DevOps & Deterministic Core (`Erp.Core` 3NF migrations, governance, RBAC/price-masking, stock/`WAC`/finance math, API key encryption, local token-budget ledger, and `proposalToken` confirmation + `AuditLog`); **Dev Musab** owns **Frontend & AI Agent end-to-end** (`@erp/sdk`, `qasr-pwa`, AND building the Milestone 6 AI Agent — server-side `Microsoft.Extensions.AI` + Gemini wiring, prompts, tool bindings, and isolated invoice OCR in `Erp.Core/Features/Ai` & `Erp.Api/Endpoints/AiEndpoints.cs` calling Dev Bilal's deterministic handlers so zero AI keys ever enter the browser).
- **Single-Source-of-Truth & Anti-Contradiction Protocol:**
  1. **Precedence hierarchy:** When documents conflict, the canonical source of truth wins in strict order: `PRD.md` + `docs/adr/*` (what & why) → `docs/architecture/unified-roadmap.md` + `database-schema-3nf.md` + `/openapi/v1.json` (locked cross-team contracts) → `.scratch/*` specs & tickets. Never contradict a higher-tier doc silently.
  2. **Same-commit ripple rule:** Any change to a business rule, team ownership split, route, DTO schema name, or `ProblemDetails` `code` MUST update `PRD.md` and `docs/architecture/unified-roadmap.md` in the **exact same Git commit**.
  3. **Contract-exact tickets:** Every HTTP ticket must state exact routes, DTO schema names, `operationId`s, HTTP status codes, `ProblemDetails` `code` strings, strict JSON `number` OpenAPI numeric output (never `number | string` unions), and exact seeded values asserted by E2E tests, matching `@erp/sdk` and MSW byte-for-byte.
  4. **Milestone entry & exit sync audit:** Run a cross-document contradiction check across `AGENTS.md`, `docs/architecture/unified-roadmap.md`, `database-schema-3nf.md`, and active `.scratch/milestone-N-*/` specs before starting Ticket `01` of any milestone and again at its Milestone Exit Gate.
- **Strict Milestone End-to-End Exit Gate:** Never leave Milestone `N` or start Milestone `N+1` until Milestone `N` passes its full live End-to-End Exit Gate defined in `docs/architecture/unified-roadmap.md` (clean EF Core migrations + seeding on an empty SQL Server database, zero-error `pnpm gen:api` against live `/openapi/v1.json`, all backend & frontend automated tests/linters green, and live Arabic RTL tablet E2E verification with `VITE_USE_MOCKS=false`).
- **Bilingual documentation (EN + AR stacked by section):** All project `.md` documentation files — including `PRD.md`, `AGENTS.md`, `docs/adr/*`, `docs/architecture/*`, `docs/agents/*`, and all future milestones, specs, and issue tickets under `.scratch/` — must be written bilingually in a single file with the English and Arabic blocks stacked under each section, and kept in sync on every edit. *(Exception: `GLOSSARY.md` stays a compact single-entry EN/AR dictionary.)*
- **Commit after every verified change:** Always create a clean, scoped local Git commit automatically after completing any verified code or documentation edit (do not auto-push unless explicitly requested).

### العربية (AR)
- مشروعان فقط للخلفية بالإضافة للاختبارات: `Erp.Core`، `Erp.Api`، `Erp.Tests`.
- حزمتان فقط للواجهة عبر `pnpm`: `@erp/sdk` (TypeScript معزول + `@erp/sdk/react` بلا أي واجهة — ADR-0005) وتطبيق `apps/qasr-pwa` (ADR-0007).
- **يُمنع إضافة:** `Generic Repository / UoW`، `AutoMapper`، `MediatR`، `FluentValidation`، `Redis`، `Hangfire`، طوابير الرسائل، تعدد المستأجرين (`TenantId`)، `Storybook`، حزمة `@erp/ui` ثالثة، أو طبقات معمارية إضافية.
- حالة استخدام واحدة = ملف واحد في `Erp.Core/Features/<Module>/...` (سجل الطلب + سجل الاستجابة + فئة الـ Handler).
- تُركَّب شاشات الميزات في `qasr-pwa/src/features/` من قوالب `src/ui/` المقفلة بخصائص RTL المنطقية ومكون `<Money />` (الآمن مع حجب الأسعار `null`)؛ ويُمنع استخدام `<button>`/`<table>`/`animate-pulse` الخام داخل الميزات.
- **حدود بنية الواجهة الأمامية:** يُخصَّص `qasr-pwa/src/app/` للربط الهيكلي فقط (`AppShell`، `Router`، `Providers`، `/dev/ui-kit`) بينما توضع شاشات الدخول في `src/features/auth/` والرئيسية في `src/features/dashboard/`؛ وتُفرض تبعية أحادية الاتجاه (`qasr-pwa → @erp/sdk` دون العكس أبداً — تبقى اختبارات `@erp/sdk` مستقلة ولا تستورد من `qasr-pwa/src/mocks/`)؛ ويُمنع استخدام الكلاسات الاتجاهية الفيزيائية (`ml-*`, `mr-*`, `pl-*`, `pr-*`, `left-*`, `right-*`) في `src/features/` و`src/ui/patterns/` و`src/ui/erp/` (مع حصر العناصر الخام داخل `src/ui/primitives/` فقط).
- **قواعد العمل، فحص الصلاحيات، وحجب الأسعار تعيش على الخادم**، وليس في الواجهة أبداً.
- المبالغ المالية تستخدم `decimal` بدقة `HasPrecision(18,3)`؛ والمتوسط المرجح `WAC` بدقة `(18,6)`. يُخزّن بالدقة الكاملة ويُقرّب للعرض فقط.
- تُخزّن الأوقات بتوقيت `UTC`؛ وتُحسب التواريخ التجارية وقاعدة الـ 24 ساعة بتوقيت `Asia/Amman` وفق ساعة الخادم (`TimeProvider`).
- كل طلب كتابة يحمل `Idempotency-Key` (GUID) و`X-Client-Created-At` (UTC ISO-8601) كـ **ترويسات HTTP Headers** (تُفحص عبر `EndpointFilter` واحد موحد ولا تُكرَّر داخل جسم الـ Request DTO).
- **لا قيم خاصة بأي عميل داخل الكود.** استخدم `SystemSettings` أو `src/brand/` أو إعدادات النشر.
- تعديلات قاعدة البيانات تتم فقط عبر `EF Core Migrations`. يُمنع تعديل القاعدة يدوياً. عند بداية كل مرحلة، يُوثَّق تصميم جداولها بصيغة 3NF أولاً في `docs/architecture/database-schema-3nf.md` (ADR-0002) وتُراجع، ثم تُحوَّل لكيانات Code-First ويُتحقق من نجاح تطبيق الـ Migration على حاوية Docker SQL Server قبل بناء الـ Handlers.
- لا ترفع أي أسرار إلى Git ولا تضع مفاتيح الـ AI في متغيرات المتصفح `VITE_*`. الأسرار الحقيقية تعيش في `Docker Secrets` خارج Git.
- **عزل تبعيات وبيئة الخلفية:** يُثبَّت إصدار `.NET SDK` في `backend/global.json`، وتُدار نسخ حزم NuGet مركزياً في `backend/Directory.Packages.props` (مع ملفات الـ Lock)، وتُشغَّل أداة `dotnet-ef` محلياً عبر `backend/.config/dotnet-tools.json` (`dotnet tool restore`)، ويُجرى التطوير والاختبار محلياً على حاوية Docker SQL Server (`backend/docker-compose.dev.yml`) لمطابقة خادم Contabo.
- **حدود الملكية وبناء الوكيل الذكي (`Team & AI Agent Ownership`):** يتولى **Dev Bilal** الخلفية وقاعدة البيانات والنشر والمعالجات الحتمية (`Erp.Core` ترحيلات 3NF، الحوكمة، الصلاحيات الحية وحجب الأسعار، معادلات المخزون/`WAC`/الربحية، تشفير مفتاح الـ AI، سجل سقف الميزانية المحلي، وتأكيد `proposalToken` + `AuditLog`)؛ ويتولى **Dev Musab** **الواجهة وبناء الوكيل الذكي (`AI Agent`) بالكامل** (`@erp/sdk`، و`qasr-pwa`، وبناء وكيل المرحلة 6 عبر `Microsoft.Extensions.AI` + `Gemini` على الخادم والـ Prompts وربط الأدوات وقارئ الفواتير المعزول داخل `Erp.Core/Features/Ai` و`Erp.Api/Endpoints/AiEndpoints.cs` باستدعاء معالجات Dev Bilal الحتمية بصفر مفاتيح في المتصفح).
- **بروتوكول مصدر الحقيقة الواحد ومنع التناقض (`Anti-Contradiction Protocol`):**
  1. **تسلسل المرجعية الحاكمة:** عند أي تعارض بين الوثائق، تُحسم الأولوية بالترتيب الصارم: `PRD.md` + `docs/adr/*` (ماذا ولماذا) ← `docs/architecture/unified-roadmap.md` + `database-schema-3nf.md` + `/openapi/v1.json` (العقود المشتركة المقفلة) ← مواصفات وتذاكر `.scratch/*`. يُمنع مخالفة وثيقة أعلى بصمت.
  2. **قاعدة التحديث المتزامن في نفس الكوميت:** أي تعديل في قاعدة عمل أو حدود مسؤوليات أو مسار API أو اسم DTO أو كود خطأ `ProblemDetails` يجب تحديثه في `PRD.md` و`docs/architecture/unified-roadmap.md` في **نفس الكوميت تماماً**.
  3. **تذاكر مطابقة حرفياً للعقد:** يجب أن تنص كل تذكرة HTTP على المسارات، وأسماء سجلات الـ DTO، والـ `operationId`، وأكواد HTTP، وأكواد `ProblemDetails`، وإخراج الأرقام في OpenAPI كـ `number` صريح (بلا `number | string`)، والبيانات المزروعة المفحوصة في E2E بتطابق حرفي مع `@erp/sdk` و`MSW`.
  4. **فحص التطابق عند دخول وخروج كل مرحلة:** يُجرى فحص تعارض شامل بين `AGENTS.md` و`docs/architecture/unified-roadmap.md` و`database-schema-3nf.md` ومواصفات المرحلة النشطة قبل بدء التذكرة `01` لأي مرحلة وعند بوابة خروجها (`Exit Gate`).
- **بوابة الخروج الشاملة لكل مرحلة (`End-to-End Exit Gate`):** يُمنع الخروج من المرحلة `N` أو الانتقال للمرحلة `N+1` قبل اجتياز بوابة الاختبار الشامل الحية المحددة في `docs/architecture/unified-roadmap.md` (تطبيق الـ Migrations والزرع على قاعدة SQL Server فارغة، نجاح `pnpm gen:api` من `/openapi/v1.json` الحي بصفر أخطاء، نجاح جميع اختبارات وفحوصات الخلفية والواجهة، والتحقق الحي End-to-End على التابلت العربي مع `VITE_USE_MOCKS=false`).
- **التوثيق ثنائي اللغة (إنجليزي + عربي تحت بعض لكل قسم):** يجب كتابة جميع ملفات `.md` التوثيقية في المشروع — بما فيها `PRD.md`، و`AGENTS.md`، وملفات `docs/adr/`، و`docs/architecture/`، و`docs/agents/`، وجميع المراحل (`Milestones`) والمواصفات (`Specs`) والتذاكر (`Tasks/Issues`) المستقبلية تحت `.scratch/` — بنسختين إنجليزية وعربية في نفس الملف وتحت بعض لكل قسم، مع الحفاظ على تطابقهما عند كل تعديل. *(استثناء: يبقى `GLOSSARY.md` قاموساً مختصراً للمصطلحات الإنجليزية ومقابلها العربي دون كتل مزدوجة.)*
- **كوميت تلقائي بعد كل تعديل:** اعمل `git commit` محلي نظيف ومحدد النطاق تلقائياً بعد إتمام أي تعديل مُتحقَّق منه في الكود أو التوثيق (دون عمل `git push` إلا بطلب صريح).

---

## Agent skills / مهارات الوكلاء

### Issue tracker / متتبع التذاكر
- **EN:** Local markdown files under `.scratch/<feature>/`. See `docs/agents/issue-tracker.md`.
- **AR:** ملفات Markdown محلية ضمن `.scratch/<feature>/`. راجع `docs/agents/issue-tracker.md`.

### Domain docs / وثائق المجال
- **EN:** Single-context: `GLOSSARY.md` + `docs/adr/` at the repo root. See `docs/agents/domain.md`.
- **AR:** سياق واحد: `GLOSSARY.md` + `docs/adr/` في جذر المستودع. راجع `docs/agents/domain.md`.
