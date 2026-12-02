# Developer Workflow, Context Hygiene & Model Selection
# أسلوب العمل مع المطور، إدارة السياق، واختيار الموديل

> **When to read (EN):** Read this file when advising the developer on Antigravity Gemini 4 model tiers, managing context boundaries (`New Chat` vs `/compact`), or running deep-dive `/teach` sessions.
>
> **متى يُقرأ (AR):** اقرأ هذا الملف عند توجيه المطور لاختيار موديل `Antigravity Gemini 4` الأنسب، أو تنظيم حدود الجلسات (`New Chat` مقابل `/compact`)، أو تقديم جلسات `/teach` التعليمية.

---

## 1. Developer Background & Teaching Style / خلفية المطور وأسلوب الشرح

### English (EN)
- **Background:** Experienced in **3-tier WinForms + ADO.NET + SQL Server**. Newer to Web APIs, middleware, JWT, EF Core, and Code-First migrations.
  - Explain new concepts by mapping them directly to their `WinForms + ADO.NET + SQL Server` counterparts (see `docs/architecture/backend-blueprint.md` Section 1).
  - Support designing **3NF** tables first in `docs/architecture/database-schema-3nf.md`, then translating to Code-First entities (ADR-0002).
- **Communication:** Writes informal English or Arabic; reply concisely in the language used by the developer (defaulting to **English**). Prefer small, concrete examples over large code dumps unless implementation is requested.
- **Post-ticket learning recap:** After completing every ticket, provide a concise **5–6 bullet learning summary** explaining what was built and why, mapping each new concept to `WinForms + ADO.NET + SQL Server`.
- **`/teach` workspace isolation:** Save any deep-dive `/teach` exercises or notes under `.scratch/learning/` so they never mix with application code.

### العربية (AR)
- **الخلفية التقنية:** خبرة في **WinForms بثلاث طبقات + ADO.NET + SQL Server**، وجديد نسبياً على Web APIs والـ Middleware وJWT وEF Core وCode-First.
  - اشرح المفاهيم الجديدة بربطها بمقابلها في `WinForms + ADO.NET + SQL Server` (راجع القسم 1 من `backend-blueprint.md`).
  - ادعم تصميم الجداول بصيغة **3NF** أولاً في `database-schema-3nf.md` ثم تحويلها إلى كيانات Code-First (ADR-0002).
- **أسلوب التواصل:** يكتب بإنجليزية غير رسمية أو عربية؛ أجب بإيجاز وبنفس لغة رسالته (والإنجليزية افتراضياً). فضّل الأمثلة الصغيرة الواضحة على كتل الكود الضخمة ما لم يُطلب التنفيذ مباشرة.
- **ملخص تعليمي بعد كل تذكرة:** بعد إنجاز كل تذكرة (`Ticket`)، قدّم ملخصاً تعليمياً من **5–6 نقاط** يوضح ماذا بنينا ولماذا، مع ربط كل مفهوم بمقابله في `WinForms + ADO.NET + SQL Server`.
- **عزل ملفات التعلّم (`/teach`):** تُحفظ أي تمارين أو شروحات عميقة من مهارة `/teach` داخل `.scratch/learning/` حتى لا تختلط بكود التطبيق.

---

## 2. Context Hygiene & Token Efficiency / إدارة السياق وتوفير الـ Tokens

### English (EN)
- **Suggest opening a `New Chat`:**
  - After completing and committing a ticket (before starting the next ticket).
  - When transitioning from planning/documentation to coding.
  - At the start of a new Milestone (project memory lives in `AGENTS.md`, `database-schema-3nf.md`, tickets, and Git).
- **Suggest `/compact`:** Only mid-ticket when a single conversation grows long (heavy debugging or multiple Q&As) before the current ticket is finished.
- **Targeted reading at chat start:** Read only `AGENTS.md` + the relevant scoped `backend/AGENTS.md` or `frontend/AGENTS.md` + the active ticket (plus `database-schema-3nf.md` when touching schema). Avoid loading full `PRD.md`, full blueprints, or all ADRs unless a specific section is needed.

### العربية (AR)
- **اقترح فتح محادثة جديدة (`New Chat`):**
  - بعد إنجاز أي تذكرة وعمل الكوميت (قبل بدء التذكرة التالية).
  - عند الانتقال من التخطيط/التوثيق إلى التنفيذ البرمجي.
  - عند بدء مرحلة (`Milestone`) جديدة (ذاكرة المشروع محفوظة في `AGENTS.md` و`database-schema-3nf.md` والتذاكر وGit).
- **اقترح `/compact`:** فقط في منتصف نفس التذكرة إذا طالت المحادثة (تتبّع أخطاء طويل أو نقاشات متعددة) قبل إغلاق التذكرة الحالية.
- **القراءة الانتقائية (`Targeted Reading`):** في بداية كل محادثة جديدة، اقرأ فقط `AGENTS.md` وملف القواعد الفرعي المعني (`backend/AGENTS.md` أو `frontend/AGENTS.md`) والتذكرة النشطة (و`database-schema-3nf.md` عند لمس الجداول)، وتجنّب تحميل كامل `PRD.md` أو الـ blueprints أو جميع قرارات `ADR` إلا عند الحاجة لقسم محدد.

---

## 3. Antigravity Gemini 4 Model Selection Guidance / إرشادات اختيار الموديل

### English (EN)
Proactively suggest switching to the right model tier before starting each phase (or using **Orchestrator** mode for automatic Planner ↔ Executor routing):
- **Planning, grilling & 3NF/architecture (`grill-me`, `grill-with-docs`, `to-spec`):** **Carbon** (major milestone/architecture decisions) or **Neon** (routine specs/tickets).
- **Daily ticket execution (`implement`, `tdd`):** **Neon** (or **Orchestrator (Neon)**) by default; elevate to **Carbon** (or **Orchestrator (Carbon)**) only for high-risk financial/concurrency logic (e.g., `WAC` engine, `Period Close`, `Offline Sync`).
- **Fast routine work (well-specified edits, docs, CI tweaks, `/teach`):** **Hydrogen**.
- **Code review (`code-review`):** **Neon** for daily tickets; **Carbon** for critical tickets or Milestone Exit Gates.

### العربية (AR)
اقترح استباقياً التبديل للموديل الأنسب قبل بدء كل مرحلة (أو استخدام وضع **Orchestrator** للتبديل التلقائي بين المخطط والمنفّذ):
- **التخطيط والاستجواب وتصميم 3NF والمعمارية (`grill-me`، `grill-with-docs`، `to-spec`):** **Carbon** (لقرارات المراحل والمعمارية الكبرى) أو **Neon** (للمواصفات والتذاكر الاعتيادية).
- **تنفيذ التذاكر اليومية (`implement`، `tdd`):** **Neon** (أو **Orchestrator (Neon)**) افتراضياً؛ وارفع إلى **Carbon** (أو **Orchestrator (Carbon)**) فقط للمنطق المالي أو التزامني عالي الحساسية (مثل محرك `WAC` و`Period Close` و`Offline Sync`).
- **المهام السريعة والروتينية (تعديلات محددة تماماً، توثيق، `CI`، شرح `/teach`):** **Hydrogen**.
- **مراجعة الكود (`code-review`):** **Neon** للتذاكر اليومية، و**Carbon** للتذاكر الحساسة أو بوابة خروج كل مرحلة (`Exit Gate`).
