# Product Requirements Document (PRD v1.1 — English & العربية)
## Integrated Inventory, Workshops, Showrooms & AI Agent ERP (Resellable, Headless-First Core)
## النظام المتكامل لإدارة المخزن المركزي، المشاغل، المعارض، والوكيل الذكي (نواة قابلة لإعادة البيع وتبديل الواجهة)

> **How to build it / كيف نبني النظام:** [`docs/architecture/backend-blueprint.md`](./docs/architecture/backend-blueprint.md) · [`docs/architecture/frontend-blueprint.md`](./docs/architecture/frontend-blueprint.md) · **Why (ADRs) / القرارات المعمارية:** [`docs/adr/`](./docs/adr/) · **Terms / المصطلحات:** [`GLOSSARY.md`](./GLOSSARY.md)

---

### Overview (EN)

| Item | Decision |
| :--- | :--- |
| **First Customer** | Al-Qasr Al-Sharqi Bakeries & Sweets (Decision maker: **CFO**) |
| **Resale Model** | One-time sale, standalone install per customer (**Single-Tenant Standalone** — no `TenantId`) with a 100% swappable UI |
| **Scale** | 5–10 users max, ~2 active at once → **simplicity over enterprise ceremony** |
| **Tech Stack** | `.NET 10 LTS` (Minimal APIs + EF Core 10) + `SQL Server 2022 Express` + `React 19 PWA` + `Firebase Auth` + `Google Gemini API` |
| **Runtime Environment** | Windows & Android tablets (Arabic RTL touch UI + offline support) + Contabo VPS (Docker + Docker Secrets + Caddy SSL) |
| **Currency & Precision** | `JOD` — `DECIMAL(18,3)` for amounts and `DECIMAL(18,6)` for **WAC**; stored at full precision and rounded for display only via `SystemSettings` |
| **Time Zone** | Stored in `UTC`; business dates and the 24h rule computed in `Asia/Amman` using **server time** |

### نظرة عامة (AR)

| البند | القرار المعتمد |
| :--- | :--- |
| **العميل الأول** | مخابز وحلويات القصر الشرقي (صاحب القرار: **المدير المالي**) |
| **نموذج العمل وإعادة البيع** | بيع لمرة واحدة كنسخة مستقلة لكل عميل (**Single-Tenant Standalone** — بلا `TenantId`) مع فصل كامل للواجهة لإعادة التخصيص والبيع |
| **حجم الاستخدام** | 5–10 مستخدمين كحد أقصى، ونحو 2 متزامنين ← **البساطة أولوية على التعقيد المؤسسي** |
| **البنية التقنية** | `.NET 10 LTS` (Minimal APIs + EF Core 10) + `SQL Server 2022 Express` + `React 19 PWA` + `Firebase Auth` + `Google Gemini API` |
| **بيئة التشغيل** | تابلت Windows & Android (واجهة لمس عربية RTL + دعم الأوفلاين) + Contabo VPS (Docker + Docker Secrets + Caddy SSL) |
| **العملة والدقة** | الدينار الأردني `JOD` — `DECIMAL(18,3)` للمبالغ و`DECIMAL(18,6)` لمتوسط التكلفة؛ يُخزَّن بالدقة الكاملة ويُقرَّب عند العرض فقط حسب الإعدادات |
| **المنطقة الزمنية** | التخزين بتوقيت `UTC`؛ التاريخ التجاري وقاعدة الـ 24 ساعة بتوقيت `Asia/Amman` حسب ساعة **الخادم** |

---

## 1. Business Goals & Explicit Out-of-Scope / الأهداف وخارج النطاق

### Business Goals (EN)
1. **True cost and profit:** Monthly profit based on actual consumed/issued cost + **Waste** + monthly expenses, not raw purchases (solves the 500,000 JOD distortion).
2. **Waste and custody control:** Track **Workshop Custody** and flag any **Waste Deviation** above the allowed threshold immediately.
3. **Governance:** No unapproved edits, deletes, cancellations, or late entries—everything requires **CFO** approval with a full **Audit Log**.
4. **Server-side price masking:** Assistants cannot see prices or profits via the UI, API, or AI tools.
5. **Resellability:** Deploy to a new customer with a re-skinned UI **without modifying backend code**.

### أهداف العمل (AR)
1. **معرفة التكلفة والربح الحقيقيين:** ربح شهري مبني على تكلفة المستهلك والمُخرج فعلياً + التالف + المصاريف الشهرية، لا على المشتريات (حل أزمة الـ 500,000 د.أ).
2. **ضبط الهدر والعهدة:** تتبع ذمة كل مشغل وكشف أي هدر يتجاوز النسبة المسموحة فوراً.
3. **الحوكمة:** لا تعديل أو حذف أو إلغاء أو إدخال متأخر دون موافقة المدير المالي، مع سجل تدقيق كامل.
4. **حجب الأسعار على الخادم:** المساعدون لا يرون الأسعار أو الأرباح عبر الواجهة أو الـ API أو أدوات الـ AI.
5. **قابلية إعادة البيع:** نشر نسخة جديدة لعميل آخر بواجهة جديدة **دون تعديل كود الخادم**.

### Out of Scope — Deliberate (EN)
- No POS and no tracking of **Showroom** retail sales to end customers.
- No expiry dates; no returns from **Workshops** to the **Main Warehouse** or from **Showrooms** to **Workshops**.
- No horizontal transfers between **Showrooms**.
- No separate invoice tax or shipping lines.
- No barcodes.
- No multi-tenancy (`TenantId`) or shared hosting.
- No user-to-user chat (notifications and **Approval Requests** only).

### خارج النطاق — عن قصد (AR)
- لا نقاط بيع (POS) ولا تتبع لبيع المعرض للجمهور.
- لا تواريخ صلاحية، ولا مرتجعات من المشغل للمخزن أو من المعرض للمشغل.
- لا حركة أفقية بين المعارض.
- لا ضرائب ولا شحن منفصل على الفواتير.
- لا باركود.
- لا تعدد مستأجرين (`TenantId`) ولا استضافة مشتركة.
- لا محادثة (Chat) بين المستخدمين — التواصل عبر الإشعارات وطلبات الموافقة فقط.

---

## 2. Architecture & Resale Requirements / متطلبات المعمارية وإعادة البيع

### English (EN)
1. **Simple backend:** Two projects (`Erp.Core` vertical slices using EF Core `DbContext` directly + `Erp.Api` Minimal APIs) plus `Erp.Tests`. No Generic Repository/UoW, AutoMapper, MediatR, FluentValidation, Redis, Hangfire, or message buses (ADR-0003).
2. **Headless-first UI separation (`@erp/sdk`):** All HTTP calls, caching, Firebase token refresh, and the offline queue live in `frontend/packages/erp-sdk` (zero UI code) from day one (ADR-0005). A new customer UI is a new app in `frontend/apps/<client>-ui` importing `@erp/sdk`.
3. **Per-customer configuration (`SystemSettings`):** Single record per install holding all customer-specific values:
   - Company name, logo, and address (also used in PDF report headers).
   - Currency and display decimal places.
   - **Waste Threshold** (`7%` for Al-Qasr).
   - **Back-Entry Window** (`24 hours` for Al-Qasr).
   - Entity display labels (e.g., `Workshop`/`Kitchen`, `Showroom`/`Branch`).
   - Feature flags (e.g., **Tray Custody**, AI Agent, Offline).
   > **Rule:** If another bakery might want a different value, it belongs in `SystemSettings`, not in code.
4. **One backend codebase:** Never fork the backend per customer; differences go into `SystemSettings` or feature flags.
5. **First-run seeding:** On an empty database, the app automatically applies EF Core migrations and seeds default roles/permissions (editable), the admin user, base units, and `SystemSettings`.
6. **Secure per-customer delivery:** Pre-built Docker containers (`docker logout` after install); secrets passed via **Docker Secrets** (`/run/secrets/`); SQL Server port `1433` closed outside the internal Docker network; separate Firebase project, Gemini key, domain, and DB password per customer.

### العربية (AR)
1. **خادم بسيط:** مشروعان فقط (`Erp.Core` بمجلدات ميزات تستخدم `EF Core DbContext` مباشرة + `Erp.Api` للـ Minimal APIs) بالإضافة إلى `Erp.Tests`. يمنع إضافة `Generic Repository / UoW`، `AutoMapper`، `MediatR`، `FluentValidation`، `Redis`، `Hangfire`، أو طوابير رسائل (ADR-0003).
2. **فصل الواجهة عبر `@erp/sdk` من اليوم الأول:** جميع طلبات الشبكة، الكاش، تجديد توكن Firebase، وطابور الأوفلاين تعيش داخل `frontend/packages/erp-sdk` (بلا أي كود UI) (ADR-0005). لبناء واجهة لعميل آخر يُنشأ تطبيق جديد في `frontend/apps/<client>-ui` يستورد `@erp/sdk` فقط.
3. **إعدادات المنشأة (`SystemSettings`):** سجل واحد لكل نسخة يحفظ كل قيمة خاصة بالعميل:
   - اسم المنشأة، الشعار، العنوان (تُستخدم أيضاً في ترويسة تقارير PDF).
   - العملة وعدد الخانات العشرية للعرض.
   - نسبة الهدر الطبيعي المسموح (`7%` للقصر الشرقي).
   - مهلة الإدخال الرجعي (`24 ساعة` للقصر الشرقي).
   - مسميات الكيانات (`مشغل/مطبخ`، `معرض/فرع`).
   - مفاتيح تفعيل الميزات الاختيارية (عهدة الصواني، الوكيل الذكي، الأوفلاين).
   > **القاعدة:** إذا كان مخبز آخر قد يريد قيمة مختلفة، فمكانها `SystemSettings` وليس الكود.
4. **كود خادم واحد لكل العملاء:** لا نسخ (Fork) لكل عميل؛ الاختلافات عبر الإعدادات ومفاتيح الميزات.
5. **التشغيل الأول التلقائي (Seed):** عند تشغيل قاعدة بيانات فارغة، يطبّق النظام الـ Migrations تلقائياً ويزرع الأدوار والصلاحيات الافتراضية (قابلة للتعديل)، حساب المدير، الوحدات الأساسية، وسجل `SystemSettings`.
6. **التسليم الآمن المنفصل لكل عميل:** حاويات Docker مترجمة وجاهزة (مع `docker logout` بعد التثبيت)؛ الأسرار عبر **`Docker Secrets` (`/run/secrets/`)**؛ منفذ `SQL Server (1433)` مغلق خارج شبكة Docker الداخلية؛ مشروع Firebase ومفتاح Gemini ونطاق وكلمة سر قاعدة بيانات منفصلة لكل عميل.

---

## 3. Roles, Permissions & Security / الأدوار، الصلاحيات، والأمان

### English (EN)
- **Authentication:** `Firebase Auth` (dedicated Firebase project and service account per customer). The **CFO** creates and disables staff accounts from the admin screen via `FirebaseAdmin SDK`.
- **Live RBAC (SQL Server + `IMemoryCache`):** Permissions are stored in SQL and evicted from cache immediately when changed (no waiting for Firebase token expiry). Seeded default roles (editable):
  - **CFO (Top Admin):** Full access; dynamically adds **Workshops**, **Showrooms**, users, and units; sees prices and profits; approves **Waste**, edit/delete/cancel requests, late entries, and **Stock Counts**; closes periods; has a full notifications screen.
  - **Assistant 1 (Warehouse & Issuing):** Records **Main Warehouse** purchases and **Issues** to **Workshops** and **Showrooms** (cannot return **Trays**); prices/profits hidden by default; bound by the 24h **Back-Entry Window** and post-approval lock.
  - **Assistant 2 (Workshops & Showrooms):** Records **Workshop** production, **Tray** weights, **Showroom** receipts, and empty **Tray** returns; prices/profits hidden by default; bound by the 24h **Back-Entry Window** and post-approval lock.
- **Zero Data Leak (Server & AI):** When price/profit visibility is denied, the server strips financial fields from API DTOs and from AI tool outputs before sending them to the model.
- **Notifications (no chat):** Full notifications screen for the **CFO** (movements, requests, alerts) and approval-status notifications for **Assistants**. Starts with ~30s polling; `SignalR` added when real-time push is needed.

### العربية (AR)
- **المصادقة:** `Firebase Auth` (مشروع Firebase ومفتاح حساب خدمة خاص بكل عميل)، مع إنشاء وتعطيل حسابات الموظفين من شاشة المدير المالي عبر `FirebaseAdmin SDK`.
- **الصلاحيات الحية (SQL Server + `IMemoryCache`):** تُحفظ الصلاحيات في قاعدة البيانات وتُبطَل من الكاش فور تعديلها دون انتظار انتهاء توكن Firebase. الأدوار المزروعة افتراضياً (قابلة للتعديل):
  - **المسؤول الأعلى (المدير المالي):** كامل الصلاحيات؛ يضيف مشاغل ومعارض ومستخدمين ووحدات ديناميكياً؛ يرى الأسعار والأرباح؛ يعتمد التالف وطلبات التعديل/الحذف/الإلغاء والإدخال المتأخر والجرد؛ يُقفل الفترات؛ يملك شاشة إشعارات شاملة.
  - **مساعد 1 (المخزن والترحيل):** إدخال مشتريات المخزن وصرفها للمشاغل والمعارض (دون استرداد الصواني)؛ الأسعار والأرباح محجوبة افتراضياً؛ مقيد بمهلة الـ 24 ساعة وقفل ما بعد الاعتماد.
  - **مساعد 2 (المشاغل والمعارض):** تسجيل إنتاج المشاغل، أوزان الصواني، استلام المعارض، واسترداد الصواني الفارغة؛ الأسعار والأرباح محجوبة افتراضياً؛ مقيد بمهلة الـ 24 ساعة وقفل ما بعد الاعتماد.
- **حجب الأسعار على الخادم والـ AI (Zero Data Leak):** عند حجب رؤية الأسعار/الأرباح يحذف الخادم الحقول المالية من استجابات الـ API ومن مخرجات أدوات الـ AI قبل إرسالها للنموذج.
- **الإشعارات (بلا شات):** شاشة إشعارات شاملة للمدير المالي (حركات، طلبات، تنبيهات) وإشعارات حالة الموافقات للمساعدين. تبدأ بالتحديث الدوري (~30 ثانية) ويُضاف `SignalR` عند الحاجة.

---

## 4. Functional Requirements by Module / المتطلبات الوظيفية حسب الوحدات

### Module 1: Governance / الوحدة 1: الضوابط الرقابية والزمنية (`Governance`)

**English (EN):**
1. **No expiry dates, no returns:** Issued materials stay in **Workshop Custody**; **Showrooms** bear their own spoilage.
2. **24h Back-Entry Window:** **Assistants** may date movements within the configured window only (checked against **server time** in `Asia/Amman`). Older entries automatically become an **Approval Request** for the **CFO**.
3. **Post-Approval Lock & Audit Log:** **Locked Documents** cannot be edited, deleted, or cancelled directly. **Assistants** submit a reasoned **Approval Request**; changes execute only on **CFO** approval with full before/after snapshots in `AuditLog`. Every write is logged automatically (who, when, what).
4. **Period Close:** The **CFO** closes periods **monthly** and closures are **irreversible**. No movement may be posted, edited, or cancelled inside a closed period (by any user), bounding **WAC** replay depth; any later adjustment is posted in the current open period.

**العربية (AR):**
1. **لا تواريخ صلاحية ولا مرتجعات:** المواد المسحوبة تبقى في ذمة المشغل؛ والمعرض يتحمل تالفه.
2. **مهلة الـ 24 ساعة:** يُسمح للمساعد بتسجيل الحركات بتاريخ ضمن المهلة فقط (حسب ساعة **الخادم** وتوقيت `Asia/Amman`)؛ أي حركة أقدم تتحول تلقائياً إلى **طلب موافقة** للمدير المالي.
3. **قفل ما بعد الاعتماد وسجل التدقيق:** بعد الاعتماد يُمنع التعديل/الحذف/الإلغاء المباشر؛ يرفع المساعد طلب موافقة مسبباً لا يُنفذ إلا بموافقة المدير المالي مع حفظ لقطة قبل/بعد كاملة في `AuditLog`. كل عملية كتابة تُسجَّل تلقائياً (من، متى، ماذا).
4. **إقفال الفترة:** يُقفل المدير المالي الفترة **شهرياً** ويكون الإقفال **غير قابل لإعادة الفتح**. بعد الإقفال يُمنع إدخال أو تعديل أو إلغاء أي حركة داخل الفترة المقفلة (لأي مستخدم)، مما يحدد أقصى عمق لإعادة احتساب الـ WAC؛ وأي تصحيح لاحق يُسجَّل في الفترة المفتوحة الحالية.

---

### Module 2: Main Warehouse, Units & Costing / الوحدة 2: المخزن المركزي، الوحدات، والتسعير (`Warehouse`)

**English (EN):**
1. **Structure & dynamic units:** One undivided **Main Warehouse** holding raw materials and ready-to-sell goods; dynamic units; multiple **Purchase Units** per **Item** with conversion factors to its **Base Unit**.
2. **No manual codes or duplicate names:** Auto-generated internal IDs; Arabic text normalization to prevent duplicates during manual entry or Excel import (~325 items, 19 categories).
3. **Stock Movements ledger (source of truth — ADR-0004):** Every stock entry/exit (purchase, issue, production, waste, reconciliation) is recorded as an immutable **Stock Movement** (Item, place, base-unit qty, cost, business date, source document). `Item.CurrentQty` and `Item.WacCost` are fast caches rebuildable from the ledger.
4. **Purchase Invoices, Bonus & WAC:**
   - Invoice amounts in `JOD` (no separate tax/shipping) + permanent archiving of the scanned/PDF original on disk outside SQL Server (included in backups).
   - **Bonus Quantity** formula: `Line Total ÷ (Purchased Qty + Bonus Qty)` in **Base Units**.
   - Unified **WAC** with **Chronological Replay** from the ledger when past invoices are added/edited/cancelled (within open periods only). Any change that would cause negative stock at **any historical point** in the **Main Warehouse** is rejected.
5. **Minimum stock & no negative balance:** Proactive low-stock alerts; online negative **Issues** are strictly blocked in the **Main Warehouse** *(only offline-synced Issues may temporarily go negative with an immediate alert — see Module 6)*; stock reconciliation is restricted to the **CFO**.
6. **Excel reports:** (1) Historical **Stock Count** on any date or date range (from the ledger); (2) Purchase Suggestion report.

**العربية (AR):**
1. **الهيكلية والوحدات الديناميكية:** مخزن رئيسي واحد غير مقسّم للمواد الخام والجاهزة للبيع؛ وحدات قياس ديناميكية؛ وتعدد وحدات الشراء للصنف بمعاملات تحويل للوحدة الأساسية.
2. **منع الكود اليدوي وتكرار الأسماء:** معرّف داخلي تلقائي؛ وتطبيع النص العربي لمنع التكرار عند الإدخال أو عند استيراد الإكسل (~325 صنفاً و19 قسماً).
3. **سجل الحركات المخزنية (مصدر الحقيقة — ADR-0004):** كل دخول أو خروج لكمية (شراء، صرف، إنتاج، تالف، تسوية) يُسجَّل كحركة غير قابلة للتعديل (الصنف، الموقع، الكمية بالوحدة الأساسية، التكلفة، التاريخ التجاري، المستند المصدر). الرصيد الحالي والـ WAC على الصنف هما نسخة سريعة يمكن إعادة بنائها من السجل.
4. **فواتير الشراء، البونص، والمتوسط المرجح (`WAC`):**
   - الفاتورة بالدينار (بلا ضرائب أو شحن منفصل) + أرشفة دائمة لملف/صورة الفاتورة على القرص خارج `SQL Server` (مشمولة بالنسخ الاحتياطي).
   - معادلة البونص: `إجمالي السطر ÷ (الكمية المشتراة + كمية البونص)` بالوحدة الأساسية.
   - المتوسط المرجح الموحد مع **إعادة الاحتساب التسلسلي (`Chronological Replay`)** من السجل عند إضافة/تعديل/إلغاء فواتير سابقة (ضمن الفترات المفتوحة فقط)، ورفض أي تغيير يؤدي لرصيد سالب **في أي نقطة تاريخية** في المخزن الرئيسي.
5. **الحد الأدنى ومنع الرصيد السالب:** تنبيه استباقي قبل النفاد؛ يُمنع الصرف بالسالب قطعياً أونلاين في المخزن الرئيسي *(باستثناء حركات الصرف المتزامنة من الأوفلاين والتي يُسمح فيها بالسالب المؤقت مع تنبيه فوري — راجع الوحدة 6)*؛ وحصر التسوية الجردية بالمدير المالي.
6. **تقارير الإكسل:** (1) الجرد التاريخي في أي تاريخ أو بين تاريخين (من السجل)؛ (2) تقرير مقترح الشراء.

---

### Module 3: Workshops, Recipes (BOM), Trays & 7% Rule / الوحدة 3: المشاغل، الوصفات، الصواني، وقاعدة الـ 7% (`Workshops & Showrooms`)

**English (EN):**
1. **Dynamic Workshops & Showrooms:** 12+ **Workshops** and 6+ **Showrooms**, expandable dynamically, with no horizontal movement between **Showrooms**.
2. **Effective-Dated Recipes (BOM) & direct flattening:** Intermediate preparations (e.g., syrup = sugar + water) are expanded directly into raw **Items** on the final **Recipe** (no intermediate items). **Recipe** versions are effective-dated; production uses the version active on the production date.
3. **Two production modes & Tare Weight:** Net-weight mode (`Gross Weight − Count × Tare Weight`) and direct unit/count mode.
4. **Workshop Custody & auto-deduction:** Production automatically deducts **Recipe** ingredients from **Workshop Custody**. Temporary negative custody is allowed (to cover delayed warehouse posting) and triggers a **CFO** alert.
5. **Workshop Waste:** Separate reasoned entry that takes effect only after **CFO** approval.
6. **Random Workshop Stock Count, 7% Rule & Reconciliation:**
   - `Theoretical Balance = Opening Balance + Period Issues − Recipe Consumption − Approved Waste`
   - `Waste Deviation = Shortage ÷ (Opening Balance + Period Issues)`
   - Within the **Waste Threshold** (`7%` default from `SystemSettings`) = normal loss; above it = immediate system & AI alert. Approving the count creates an automatic **Reconciliation Entry** setting actual count as the next period's opening balance.
7. **Showroom Receipts & Tray Custody:** Record goods received from **Workshops** and ready-to-sell goods issued from the **Main Warehouse** (no retail sales tracking). Track outgoing and returned **Trays** per **Showroom** and tray type (can be disabled via `SystemSettings`).

**العربية (AR):**
1. **المشاغل والمعارض الديناميكية:** 12+ مشغلاً و6+ معارض قابلة للزيادة، بلا حركة أفقية بين المعارض.
2. **الوصفات المؤرخة (`Effective-Dated BOM`) والتفكيك المباشر:** مكونات المواد الوسيطة (مثل القطر = سكر + ماء) تدخل كخامات مباشرة في الوصفة النهائية دون صنف وسيط؛ وتُحفظ إصدارات الوصفات بالتاريخ ويُعتمد الإصدار الساري بتاريخ الإنتاج.
3. **نمطا الإنتاج والوزن الصافي (`Tare Weight`):** نمط الوزن الصافي (`الوزن الإجمالي − العدد × وزن الصينية الفارغة`) ونمط العدد المباشر.
4. **ذمة المشغل والخصم الآلي:** خصم مكونات الوصفة آلياً من ذمة المشغل عند تسجيل الإنتاج، مع السماح بالسالب المؤقت مقروناً بتنبيه للمدير المالي لحين ترحيل صرف المخزن.
5. **تالف المشغل:** إجراء مستقل مسبب لا يُعتمد إلا بموافقة المدير المالي.
6. **الجرد العشوائي للمشغل، قاعدة الـ 7%، والتسوية:**
   - `الرصيد النظري = رصيد بداية الفترة + مسحوب الفترة − مستهلك الوصفات − التالف المعتمد`.
   - `نسبة الانحراف = العجز ÷ (رصيد بداية الفترة + مسحوب الفترة)`.
   - ضمن النسبة المسموحة (`7%` افتراضياً من الإعدادات) = هدر طبيعي؛ فوقها = تنبيه فوري في النظام والـ AI. عند اعتماد الجرد يُنشأ **قيد تسوية** آلي يعتمد الرصيد الفعلي كرصيد افتتاحي للفترة التالية.
7. **استلام المعارض وعهدة الصواني:** تسجيل ما استلمه المعرض من المشاغل والبضاعة الجاهزة من المخزن (دون تتبع البيع للجمهور)، وتتبع الصواني الخارجة والمستردة لكل معرض ونوع صينية (قابلة للتعطيل من الإعدادات).

---

### Module 4: Sales, Expenses, Profitability & Forecasts / الوحدة 4: المبيعات، المصاريف، الربحية، والتوقعات (`Finance & Forecasting`)

**English (EN):**
1. **Accounting model:** Purchases are an inventory asset; monthly profit is measured against actual consumed/issued cost + **Waste** + monthly expenses.
2. **Finished-product cost (full override):** Either automatic from **Recipe** + **WAC**, or a **Manual Cost** set by the **CFO** that **completely replaces** automatic cost across all profit calculations (**Profit Level 1** & **Profit Level 2**) while still deducting raw quantities from **Workshop Custody**.
3. **Monthly expenses:** Manual monthly entry per **Workshop** plus general overhead as needed.
4. **Financial reports & PDF export (`QuestPDF`):**
   - **Profit Level 1:** Sales and profitability per **Workshop**, and withdrawals per **Showroom**.
   - **Profit Level 2:** Consolidated company net profit (no double-counting).
   - Mandatory reports: sales of specific item(s), **Workshop** sales vs. warehouse withdrawals, **Tray Custody** & returns, historical stock & purchase suggestions.
5. **Historical Sales Reference & forecasts:** `HistoricalSalesReference` table/screen (Excel import + manual entry of prior years' sales, isolated from current stock) feeding annual/seasonal forecasts and price/expense What-If simulations.

**العربية (AR):**
1. **المعالجة المالية:** المشتريات أصل مخزني؛ والربح الشهري يُقاس على تكلفة المستهلك والمُخرج فعلياً + التالف + المصاريف الشهرية.
2. **تكلفة المنتج الجاهز (الإحلال الكامل):** إما آلياً من الوصفة + `WAC`، أو **تكلفة يدوية من المدير المالي تحلّ بالكامل محل التكلفة الآلية** في جميع حسابات الربحية (المستوى 1 والمستوى 2) مع استمرار خصم الخامات من ذمة المشغل.
3. **المصاريف الشهرية:** إدخال يدوي شهري لكل مشغل + مصروف عام عند الحاجة.
4. **التقارير المالية وتصدير `PDF` (`QuestPDF`):**
   - المستوى 1: مبيعات وربحية كل مشغل، ومسحوبات كل معرض.
   - المستوى 2: صافي الربح الموحد للمنشأة (دون ازدواجية احتساب).
   - تقارير إلزامية: مبيعات صنف/أصناف محددة، مقارنة مبيعات المشغل مقابل سحبه من المستودع، عهدة واسترداد الصواني، الجرد التاريخي ومقترح الشراء.
5. **البيانات التاريخية والتوقعات:** جدول وشاشة `HistoricalSalesReference` (استيراد إكسل + إدخال يدوي لمبيعات السنوات السابقة بمعزل عن الرصيد الحالي) لتغذية التوقعات السنوية والموسمية ومحاكي الأسعار والمصاريف (`What-If`).

---

### Module 5: Secure AI Agent / الوحدة 5: الوكيل الذكي الآمن (`AI Agent` — 11 Tasks)

**English (EN):**
1. **Safety & zero hallucination:** `Microsoft.Extensions.AI` + `Google Gemini API`; enforces user permissions and price masking; deterministic DB tools; one-time proposal tokens with human confirmation button + `AuditLog`.
2. **11 tasks in two batches:**
   - **Batch 1 (Read-only):** net profit, quantity report, waste report, optimization advice, calculate new prices (suggestion only), instant workshop waste alert, pre-holiday purchase suggestion, pricing advice.
   - **Batch 2 (Write actions requiring human confirmation):** apply price edits, edit permissions, invoice entry.
3. **Two-step invoice ingestion (zero-tool isolated flow):** Reads printed PDFs/images only + archives original + separates existing items from new items (new items must be defined before posting the invoice).
4. **API Key wallet:** Key encrypted on the server + consumption progress bar based on **locally tracked token spend** (since Google Gemini API does not expose a direct balance endpoint) + configurable budget cap + graceful `402/429` handling & low-balance alerts + quick top-up links to Google AI Studio Billing.

**العربية (AR):**
1. **الأمان وصفر هلوسة:** `Microsoft.Extensions.AI` + `Google Gemini API`؛ تقيد آلي بصلاحيات المستخدم وحجب الأسعار؛ أدوات قاعدة بيانات حتمية؛ ورموز مقترحات أحادية الاستخدام بزر تأكيد بشري + `AuditLog`.
2. **المهام الـ 11 على دفعتين:**
   - **الدفعة الأولى (قراءة فقط):** صافي الأرباح، تقرير كميات، تقرير هدر، تحسينات ونصائح، احتساب أسعار جديدة (مقترح فقط)، تنبيه فوري لهدر مشغل، اقتراح شراء قبل المناسبات، نصائح تسعير.
   - **الدفعة الثانية (تكتب بيانات بعد تأكيد بشري):** تعديلات أسعار، تعديل صلاحيات، إدخال الفواتير.
3. **مسار الفواتير بخطوتين (معزول بلا أدوات):** قراءة `PDF` وصور مطبوعة فقط + أرشفة الأصل + فصل الأصناف الموجودة عن الجديدة (تعريف الجديد أولاً قبل إدخال الفاتورة).
4. **محفظة الـ API Key:** تشفير المفتاح على الخادم + شريط استهلاك مبني على **تتبع تكلفة الـ `Tokens` محلياً** (لعدم توفر واجهة رصيد مباشرة في Google Gemini API) + سقف ميزانية قابل للضبط + معالجة أخطاء `402/429` وتنبيهات النفاد + روابط شحن سريعة لصفحة الفوترة في Google AI Studio.

---

### Module 6: Tablet PWA & Offline Queue / الوحدة 6: تطبيق التابلت والأوفلاين

**English (EN):**
- Windows & Android tablet-friendly Arabic RTL touch UI (no barcodes).
- User-isolated `Dexie.js` queue, logout blocked while unsynced items exist, automatic Firebase token refresh on reconnect.
- **Offline sync rules:**
  - Every write carries `IdempotencyKey` (prevents duplicates on retry) and `ClientCreatedAt` (device time, for display only).
  - The 24h **Back-Entry Window** is evaluated by **server receive time**; late-arriving offline entries are **never auto-rejected** and always become an **Approval Request** showing `ClientCreatedAt` to the **CFO**. If the entry's original date falls inside a **Closed Period**, CFO approval posts it into the **current open period** while keeping `ClientCreatedAt` as a reference.
  - Any offline **Issue** that causes negative **Main Warehouse** stock at sync time is **accepted as an offline-sync exception** (costed at the last known **WAC**, recalculated via chronological replay once delayed purchases are posted) and triggers an **immediate negative-stock alert** to both the **CFO** and the **Assistant**.

**العربية (AR):**
- واجهة لمس عربية RTL لتابلت Windows & Android بلا باركود.
- طابور `Dexie.js` معزول بحساب المستخدم، منع تسجيل الخروج قبل المزامنة، وتجديد تلقائي لتوكن Firebase عند عودة الاتصال.
- **قواعد المزامنة:**
  - كل حركة تحمل `IdempotencyKey` (يمنع التكرار عند إعادة الإرسال) و`ClientCreatedAt` (وقت الجهاز، للعرض فقط).
  - تُطبَّق مهلة الـ 24 ساعة حسب **وقت استلام الخادم**؛ الحركة المتأخرة **لا تُرفض تلقائياً أبداً** بل تتحول دائماً إلى **طلب موافقة** مع عرض `ClientCreatedAt` للمدير المالي. وإذا كان تاريخها الأصلي داخل **فترة مقفلة**، فإن موافقة المدير المالي تُرحّلها تلقائياً على **الفترة المفتوحة الحالية** مع حفظ `ClientCreatedAt` كمرجع.
  - أي صرف أوفلاين يسبب رصيداً سالباً في المخزن الرئيسي عند المزامنة **يُقبل كاستثناء خاص بالأوفلاين** (بتكلفة آخر `WAC` معروف وتُعاد الحسبة تلقائياً عند إدخال فاتورة الشراء المتأخرة) مع **تنبيه فوري بالرصيد السالب** لكل من **المدير المالي** و**المساعد**.

---

## 5. Non-Functional Requirements / المتطلبات غير الوظيفية

### English (EN)

| Area | Requirement |
| :--- | :--- |
| **Idempotency** | Every write request carries a unique `IdempotencyKey` from Phase 0; retries return the original result. |
| **Concurrency** | Lightweight locking (ADR-0006): row lock on stock posting, `rowversion` on editable document headers only (`409` → "refresh"). |
| **Precision** | Full precision stored (`(18,3)` / `(18,6)`); display rounding only. |
| **Time** | `UTC` storage, `Asia/Amman` business dates, server clock authoritative. |
| **Error handling** | Single global handler returning clear Arabic ProblemDetails without leaking internals. |
| **Logging** | Structured server logs to file/console (Serilog). |
| **Backups** | Automated daily backup of SQL Express (via cron/sidecar, since Express lacks SQL Agent) + invoice files, copied off-VPS, with periodic restore tests. **Active from day one.** |
| **Security** | HTTPS via Caddy; Docker Secrets; SQL port `1433` internal only; server-side auth & RBAC on every request. |
| **Testing** | Mandatory unit tests for financial/stock math: WAC, bonus split, unit conversion, 7% deviation, 24h rule, historical negative-stock check. |

### العربية (AR)

| المجال | المتطلب |
| :--- | :--- |
| **عدم التكرار** | كل طلب كتابة يحمل `IdempotencyKey` فريد من المرحلة 0؛ إعادة الإرسال تُرجع النتيجة الأصلية. |
| **التزامن** | قفل خفيف (ADR-0006): قفل صف الصنف عند الترحيل، و`rowversion` على رؤوس المستندات القابلة للتعديل فقط (`409` ← "حدّث الصفحة"). |
| **الدقة** | تخزين بالدقة الكاملة (`(18,3)` / `(18,6)`) والتقريب عند العرض فقط. |
| **الوقت** | `UTC` للتخزين، `Asia/Amman` للتاريخ التجاري، وساعة الخادم هي المرجع. |
| **الأخطاء** | معالج أخطاء موحد يُرجع رسائل عربية واضحة دون كشف تفاصيل تقنية. |
| **السجلات** | تسجيل الأخطاء والطلبات في ملفات على الخادم (Serilog). |
| **النسخ الاحتياطي** | نسخة يومية آلية لـ SQL Express (مهمة مجدولة لأن Express بلا SQL Agent) + ملفات الفواتير خارج السيرفر مع تجربة استعادة دورية. **من أول يوم تشغيل.** |
| **الأمان** | HTTPS عبر Caddy؛ Docker Secrets؛ منفذ `1433` داخلي فقط؛ فحص المصادقة والصلاحيات على الخادم لكل طلب. |
| **الاختبارات** | اختبارات آلية إلزامية للمعادلات: الـ WAC، البونص، تحويل الوحدات، نسبة الانحراف 7%، مهلة الـ 24 ساعة، ومنع السالب التاريخي. |

---

## 6. Implementation Roadmap / خارطة الطريق التنفيذية

### English (EN)
> **MVP = Phases 0–3**, then Phase 4. Offline queue and AI Agent follow once the core ERP is running live with the customer.

1. **Phase 0 — Foundation:** Git, `.NET 10` (`Erp.Core`, `Erp.Api`, `Erp.Tests`), `React 19` (`@erp/sdk`, `qasr-pwa`), SQL Server, `SystemSettings` + first-run seeder, error handler & logging, OpenAPI client generation, RTL App Shell, and **automated backups**.
2. **Phase 1 — Security & Governance:** `Firebase Auth`, live RBAC + price masking, dynamic entities, 24h rule, **Approval Requests**, `AuditLog`, **Period Close**, and notifications screen.
3. **Phase 2 — Main Warehouse & WAC:** Items, **Purchase Units**, Excel import (~325 items), **Stock Movements** ledger, **Purchase Invoices** + bonus + file archiving, **WAC** engine + chronological replay, negative-stock block, reconciliation, **Issues**, historical stock & purchase suggestions.
4. **Phase 3 — Workshops, Trays & 7% Rule:** Effective-dated **Recipes**, production recording + **Workshop Custody** deduction, approved **Waste**, **Showroom** receipts & **Tray Custody**, **Workshop Stock Count** + 7% rule + **Reconciliation Entry**.
5. **Phase 4 — Profitability, Forecasts & PDF:** Auto/manual cost, expenses, Level 1 & Level 2 profit and mandatory reports, `HistoricalSalesReference`, forecasting, `QuestPDF` export.
6. **Phase 5 — AI Agent:** Gemini integration, encrypted key & wallet, Batch 1 (read-only), then Batch 2 (human-confirmed writes + invoice ingestion).
7. **Phase 6 — Offline & Resale Packaging:** `Dexie.js` queue & sync rules, full end-to-end testing, and `deploy/customer-template/` for repeat sales.

> **Deployment note:** Deploy to Contabo (Docker Compose + Docker Secrets + Caddy) starting with the first customer release—not only in Phase 6.

### العربية (AR)
> **الـ MVP = المراحل 0 إلى 3**، ثم المرحلة 4. الأوفلاين والوكيل الذكي بعد تشغيل النواة فعلياً لدى العميل.

1. **المرحلة 0 — التأسيس:** Git، هيكلية `.NET 10` (`Erp.Core`، `Erp.Api`، `Erp.Tests`) و`React 19` (`@erp/sdk`، `qasr-pwa`)، `SQL Server`، `SystemSettings` والتشغيل الأول التلقائي، معالج الأخطاء والسجلات، توليد عميل `OpenAPI`، الـ RTL App Shell، **والنسخ الاحتياطي**.
2. **المرحلة 1 — الأمان والحوكمة:** `Firebase Auth`، الصلاحيات الحية وحجب الأسعار، الكيانات الديناميكية، مهلة الـ 24 ساعة، طلبات الموافقة، `AuditLog`، إقفال الفترة، وشاشة الإشعارات.
3. **المرحلة 2 — المخزن المركزي و`WAC`:** الأصناف ووحدات الشراء واستيراد الإكسل (~325 صنفاً)، سجل الحركات، فواتير الشراء والبونص وأرشفة الملفات، محرك `WAC` وإعادة الاحتساب التسلسلي، منع السالب، التسوية الجردية، الصرف، والجرد التاريخي ومقترح الشراء.
4. **المرحلة 3 — المشاغل والصواني والـ 7%:** الوصفات المؤرخة، تسجيل الإنتاج وخصم ذمة المشغل، التالف المعتمد، استلام المعارض وعهدة الصواني، وجرد المشغل بقاعدة الـ 7% وقيد التسوية.
5. **المرحلة 4 — الربحية والتوقعات والـ PDF:** التكلفة الآلية/اليدوية، المصاريف، تقارير الربحية بمستويين والتقارير الإلزامية، `HistoricalSalesReference`، التوقعات، وتصدير `QuestPDF`.
6. **المرحلة 5 — الوكيل الذكي:** ربط Gemini، تشفير المفتاح والمحفظة، الدفعة الأولى (قراءة فقط)، ثم الدفعة الثانية (بزر التأكيد البشري ومسار الفواتير).
7. **المرحلة 6 — الأوفلاين والتجهيز لإعادة البيع:** طابور `Dexie.js` وقواعد المزامنة، الاختبارات الشاملة، وقالب النشر `deploy/customer-template/`.

> **ملاحظة النشر:** يُنشر النظام على Contabo (Docker Compose + Docker Secrets + Caddy) منذ أول نسخة يستخدمها العميل، وليس في المرحلة الأخيرة فقط.

---

## 7. Open Questions (Single Source of Truth) / الأسئلة المفتوحة (المرجع الوحيد)

### English (EN)

> All 6 open questions were resolved and signed off on **2026-11-30**.

| # | Question | Status | Final Decision |
| :--- | :--- | :--- | :--- |
| 1 | Offline entry syncing after the 24h window? | **Resolved** | Never auto-rejected; always becomes an **Approval Request** judged by server receive time, showing `ClientCreatedAt` to the **CFO**. If its original date falls in a **Closed Period**, CFO approval posts it into the **current open period** (keeping `ClientCreatedAt` as reference). |
| 2 | Offline **Issue** causing negative **Main Warehouse** stock at sync time? | **Resolved** | **Accepted as an offline-sync exception** (costed at last known **WAC**, recalculated on delayed purchase replay) with an **immediate negative-stock alert** to the **CFO** and the **Assistant**. Online Issues remain strictly blocked from going negative. |
| 3 | **Period Close** cadence and owner? | **Resolved** | **Monthly**, by the **CFO** only, and **irreversible** (any later adjustment is posted in the current open period). |
| 4 | Does Google expose a Gemini balance API? | **Resolved** | **No** (verified 2026-11-30). Use **local token-spend tracking** from Gemini response usage metadata + configurable budget cap & `402/429` alerts + quick top-up links to Google AI Studio Billing. |
| 5 | Excel library choice? | **Resolved** | **`ClosedXML`** (MIT) for native RTL worksheet support, Arabic financial formatting, and `.xlsx` import/export. |
| 6 | Sign off on **Stock Movements** ledger (ADR-0004)? | **Resolved** | **Accepted** (ADR-0004 signed off by team on 2026-11-30). |

### العربية (AR)

> تم حسم واعتماد جميع الأسئلة الستة المفتوحة بتاريخ **2026-11-30**.

| # | السؤال | الحالة | القرار النهائي المعتمد |
| :--- | :--- | :--- | :--- |
| 1 | مزامنة حركة أوفلاين بعد انتهاء مهلة الـ 24 ساعة؟ | **محسوم** | لا تُرفض تلقائياً أبداً؛ تتحول دائماً لطلب موافقة حسب وقت استلام الخادم مع عرض `ClientCreatedAt` للمدير المالي. وإذا كان تاريخها ضمن **فترة مقفلة**، ترحّلها موافقة المدير المالي تلقائياً إلى **الفترة المفتوحة الحالية** (مع حفظ `ClientCreatedAt` كمرجع). |
| 2 | صرف أوفلاين يسبب سالباً في المخزن الرئيسي عند المزامنة؟ | **محسوم** | **يُقبل كاستثناء خاص بمزامنة الأوفلاين فقط** (بآخر `WAC` معروف وتُعاد الحسبة عند إدخال المشتريات المتأخرة) مع **تنبيه فوري بالرصيد السالب** للمدير المالي والمساعد. بينما يبقى الصرف المباشر أونلاين مانعاً للسالب. |
| 3 | دورية إقفال الفترة ومن يُقفلها؟ | **محسوم** | **شهرياً**، بواسطة **المدير المالي فقط**، و**غير قابل لإعادة الفتح** (أي تصحيح لاحق يُسجَّل في الفترة المفتوحة الحالية). |
| 4 | هل توفر Google واجهة لمعرفة رصيد Gemini؟ | **محسوم** | **لا** (تم التحقق بتاريخ 2026-11-30). يُعتمد **التتبع المحلي لاستهلاك الـ `Tokens`** + سقف ميزانية وتنبيهات النفاد (`402/429`) + روابط شحن سريعة لصفحة Google AI Studio Billing. |
| 5 | مكتبة الإكسل؟ | **محسوم** | اعتماد **`ClosedXML`** (رخصة MIT) لدعمها الأصيل لصفحات RTL والتنسيق المالي العربي واستيراد/تصدير `.xlsx`. |
| 6 | اعتماد سجل الحركات المخزنية (ADR-0004)؟ | **محسوم** | **معتمد (`Accepted`)** — تمت الموافقة النهائية من الفريق بتاريخ 2026-11-30. |
