# Screen Map, Unified Login & Role Navigation (`qasr-pwa`)
# خريطة الشاشات، الدخول الموحد، والتنقل حسب الدور (`qasr-pwa`)

> **Role of this document (EN):** Complete Information Architecture (IA), unified Google Sign-In flow, role-based tablet navigation, and screen-to-pattern inventory across Milestones 1–7 (Dev Musab track).
> - **Requirements:** [`PRD.md`](../../PRD.md) · **Frontend Architecture:** [`frontend-blueprint.md`](./frontend-blueprint.md) · **Terms:** [`GLOSSARY.md`](../../GLOSSARY.md)
>
> **دور هذه الوثيقة (AR):** المعمارية المعلوماتية الكاملة للواجهة، ومسار الدخول الموحد بحساب Google، وتنقل التابلت حسب الدور، وجدول كافة شاشات النظام عبر المراحل 1–7 (مسار Dev Musab).
> - **المتطلبات:** [`PRD.md`](../../PRD.md) · **معمارية الواجهة:** [`frontend-blueprint.md`](./frontend-blueprint.md) · **المصطلحات:** [`GLOSSARY.md`](../../GLOSSARY.md)

---

## 1. Unified Login (`/login`) & Post-Login Landing / شاشة الدخول الموحدة والتوجيه بعد الدخول

### English (EN)
1. **Single `/login` screen for all users:** Displays company logo and name from `SystemSettings` and **one primary button: "Sign in with Google"** (`Firebase Auth` `GoogleAuthProvider`, popup with automatic redirect fallback on installed Android/Windows PWAs). No username/password fields, no self-signup, and no role selector.
2. **Pre-approved Gmail allowlist (server-enforced):** Because any Google account can authenticate with Firebase, `Erp.Api` grants access **only** to active Google emails pre-registered by the **CFO** in User Management. Any unregistered or disabled Gmail sees a clear Arabic notice (*"This account is not authorized — contact the CFO"*) with a **"Try another Google account"** button.
3. **Offline session continuity:** Users who are already signed in remain inside the app when connectivity drops so they can record into the `Dexie.js` offline outbox (Milestone 7); they are never forced back to `/login` offline, and manual logout is blocked while unsynced items exist.
4. **Role-aware landing redirect (based on live permissions):**
   - **CFO:** `/dashboard` (Financial summary, >7% **Waste Deviation** & low-stock alerts, pending **Approval Requests** count — with full access to every **Assistant 1** and **Assistant 2** operation).
   - **Assistant 1 (Main Warehouse):** `/warehouse/purchases` (**Purchase Invoices** & daily warehouse operations).
   - **Assistant 2 (Workshops & Showrooms):** `/workshops/production` (**Workshop** production, **Showroom** receipts, and **Tray** returns).

### العربية (AR)
1. **شاشة `/login` واحدة موحدة لجميع المستخدمين:** تعرض شعار واسم المنشأة من `SystemSettings` و**زراً رئيسياً واحداً فقط: «تسجيل الدخول بواسطة Google»** (عبر `Firebase Auth` مع دعم `Popup` والتحويل التلقائي لـ `Redirect` على تطبيقات الـ PWA المثبتة). لا حقول اسم مستخدم أو كلمة مرور، ولا تسجيل ذاتي، ولا اختيار دور.
2. **قائمة بريد Google المصرح بها مسبقاً (مفروضة على الخادم):** لأن أي حساب Gmail يمكنه المصادقة مع Firebase، يقبل `Erp.Api` الدخول **حصراً** لحسابات Google المفعّلة التي أضافها **المدير المالي (CFO)** في شاشة المستخدمين. وأي حساب غير مسجل أو معطّل تظهر له شاشة واضحة (*«هذا الحساب غير مصرح له بالدخول — تواصل مع المدير المالي»*) مع زر **«تجربة حساب Google آخر»**.
3. **استمرارية الجلسة أثناء انقطاع الإنترنت:** يبقى المستخدم المسجّل مسبقاً داخل التطبيق عند انقطاع الشبكة ليعمل على طابور الأوفلاين (`Dexie.js` — المرحلة 7)، ولا يُطرد لـ `/login`، ويُمنع تسجيل الخروج اليدوي طالما توجد حركات غير متزامنة.
4. **التوجيه الذكي بعد الدخول (حسب الصلاحيات الحية):**
   - **المدير المالي (CFO):** `/dashboard` (ملخص الربحية + تنبيهات انحراف الـ 7% والحد الأدنى + عدد **طلبات الموافقة** المعلقة — مع صلاحية كاملة على كافة عمليات **مساعد 1** و**مساعد 2**).
   - **مساعد 1 (المخزن الرئيسي):** `/warehouse/purchases` (**فواتير الشراء** وعمليات المخزن اليومية).
   - **مساعد 2 (المشاغل والمعارض):** `/workshops/production` (إنتاج **المشاغل** واستلام **المعارض** واسترداد **الصواني**).

---

## 2. Role-Aware Navigation & Tablet Shell / التنقل المتكيف حسب الدور والتابلت

### English (EN)
- **Wide screens (`>= 1024px`):** Collapsible right sidebar grouped into **6 top-level sections** filtered dynamically by `GET /api/me` (`permissions[]`): *(1. Dashboard & Approvals, 2. Main Warehouse, 3. Workshops, 4. Showrooms, 5. Finance & Reports, 6. Administration & Settings)*. The **CFO** sees all 6 sections (including every operational screen of both **Assistants**).
- **Portrait tablets (`< 1024px`):** 4-slot touch Bottom Bar (52px targets) tailored per role:
  - **CFO:** `[Dashboard]` · `[Approvals]` · `[Reports]` · `[Full Menu Sheet (all 6 sections)]`
  - **Assistant 1:** `[Purchases]` · `[Issues]` · `[Items & Stock]` · `[My Requests]`
  - **Assistant 2:** `[Production]` · `[Showrooms & Trays]` · `[Waste]` · `[My Requests]`
- **Top header bar:** Company identity (`SystemSettings`), Offline Sync Bar/Badge (M7), **AI Assistant Drawer** trigger (M6, authorized users), Notifications bell, and User menu.

### العربية (AR)
- **الشاشات العريضة (`>= 1024px`):** شريط جانبي أيمن قابل للطي مقسّم إلى **6 أقسام رئيسية** تُفلتر تلقائياً وفق الصلاحيات الحية (`GET /api/me`): *(1. القيادة والموافقات، 2. المخزن الرئيسي، 3. المشاغل، 4. المعارض، 5. المالية والتقارير، 6. الإدارة والإعدادات)*. يرى **المدير المالي** الأقسام الستة كاملةً بما فيها جميع شاشات وعمليات المساعدَين.
- **التابلت بالوضع الطولي (`< 1024px`):** شريط سفلي لمسي من 4 أزرار كبيرة (`52px`) مخصص لكل دور:
  - **المدير المالي:** `[القيادة]` · `[الموافقات]` · `[التقارير]` · `[القائمة الكاملة (الأقسام الـ 6)]`
  - **مساعد 1:** `[فواتير الشراء]` · `[الصرف]` · `[الأصناف والأرصدة]` · `[طلباتي وإشعاراتي]`
  - **مساعد 2:** `[تسجيل الإنتاج]` · `[المعارض والصواني]` · `[تالف المشغل]` · `[طلباتي وإشعاراتي]`
- **الشريط العلوي:** هوية المنشأة (`SystemSettings`)، مؤشر المزامنة أوفلاين (M7)، زر **درج الوكيل الذكي** (M6 للمخولين)، جرس الإشعارات، وقائمة المستخدم.

---

## 3. Interaction Mode Rule / قاعدة أسلوب الإدخال (نافذة سريعة أم صفحة كاملة)

### English (EN)
- **Quick `Dialog` / `Sheet` over table:** Simple master-data entities with 1–4 fields (Units, **Workshops**, **Showrooms**, **Tray** types & **Tare Weight**, Suppliers, Users).
- **Full-page `<DocumentFormLayout />`:** Multi-line or floor-heavy transactional documents (**Purchase Invoice**, **Issue**, **Workshop** production, **Recipe**, **Stock Count**, **Showroom** receipt, **Tray** return) with local draft auto-save and 24h **Back-Entry Window** detection.

### العربية (AR)
- **نافذة سريعة (`Dialog` / `Sheet`) فوق الجدول:** لكيانات التعريف البسيطة (1–4 حقول) مثل الوحدات، **المشاغل**، **المعارض**، أنواع **الصواني** و**أوزانها الفارغة**، الموردين، والمستخدمين.
- **صفحة كاملة (`<DocumentFormLayout />`):** للمستندات الحركية متعددة السطور أو ذات الأوزان والمرفقات (**فاتورة الشراء**، **الصرف**، إنتاج **المشغل**، **الوصفة**، **الجرد**، استلام **المعرض**، واسترداد **الصواني**) مع الحفظ التلقائي للمسودات وكشف مهلة الـ 24 ساعة.

---

## 4. Complete Screen Inventory (Milestones 1–7) / جرد الشاشات الكامل (المراحل 1–7)

> **Role legend / رموز الأدوار:** `CFO` = Chief Financial Officer (full access to all operational & admin screens / صلاحية كاملة على كل الشاشات والعمليات) · `A1` = Assistant 1 (Main Warehouse / مساعد 1) · `A2` = Assistant 2 (Workshops & Showrooms / مساعد 2).

### English (EN)

| Section | Route | Screen | Default Roles | Primary Content & Actions | Pattern / Mode | Price Masking | M |
|---|---|---|---|---|---|---|---|
| **Auth** | `/login` | Unified Login | Public | Company branding + single "Sign in with Google" button | Centered Auth Card | N/A | 2 |
| **Auth** | `/unauthorized` | Access Denied | Uninvited / Disabled | Clear Arabic notice + "Switch Google Account" | Empty/Alert Card | N/A | 2 |
| **Dev** | `/dev/ui-kit` | Living UI Kit | Dev-only (`DEV`) | Core primitives, patterns, `<Money />`, `unslop` RTL check | Dev Gallery | Demo both | 1 |
| **Core** | `/dashboard` | CFO Dashboard | `CFO` | Profit snapshot, >7% **Waste** & low-stock alerts, pending approvals KPI | `PageShell` + KPI Cards | CFO only | 2–5 |
| **Core** | `/approvals` | Approvals Inbox | `CFO` | Pending **Approval Requests** (>24h, **Locked Document** edit/cancel, **Waste**, **Stock Count**) with Before/After diff & `ClientCreatedAt` | `PageShell` + `ErpDataTable` + `ConfirmOrApproveDialog` | CFO only | 2 |
| **Core** | `/notifications` | Notifications & My Requests | `CFO`, `A1`, `A2` | `CFO`: all alerts & staff activity tabs · `A1`/`A2`: own request statuses (`Pending/Approved/Rejected + reason`) | `PageShell` + `DataView` | Masked for `A1`/`A2` | 2 |
| **Warehouse** | `/warehouse/items` | Items & Stock Catalog | `CFO`, `A1` | ~325 **Items**, **Base Unit** + **Purchase Units**, Excel import wizard, low-stock badges | `PageShell` + `ErpDataTable` + `Sheet` | `WAC` masked for `A1` | 3 |
| **Warehouse** | `/warehouse/purchases` | Purchase Invoices List | `CFO`, `A1` | Invoices list, archived PDF/image viewer, "New Invoice" & "AI Import" triggers | `PageShell` + `ErpDataTable` | Totals masked for `A1` | 3 |
| **Warehouse** | `/warehouse/purchases/new` | Create / View Purchase Invoice | `CFO`, `A1` | Supplier, date, lines (`Purchase Unit`, qty, **Bonus Quantity**, line total), file upload, draft auto-save | Full-page `DocumentFormLayout` | Cost fields masked if denied | 3 |
| **Warehouse** | `/warehouse/purchases/ai-studio` | AI Invoice Studio | `CFO`, `A1` (if permitted) | Split-screen: PDF/image preview + Step 1 (match existing vs. create new **Items**) → Step 2 (post invoice) | Full-page Split-Screen | Server-enforced | 6 |
| **Warehouse** | `/warehouse/issues` | Warehouse Issues | `CFO`, `A1` | List + create **Issues** from **Main Warehouse** to **Workshops**/**Showrooms** (blocks negative stock) | `PageShell` + `DocumentFormLayout` | Cost masked for `A1` | 3 |
| **Warehouse** | `/warehouse/stock-counts` | Warehouse Stock Count & Exports | `CFO` | Physical **Stock Count** & **Reconciliation Entry**, historical stock on any date (Excel), purchase suggestions | `PageShell` + `DocumentFormLayout` | CFO only | 3 |
| **Workshops** | `/workshops/recipes` | Effective-Dated Recipes (BOM) | `CFO` | Versioned flattened raw **Item** recipes per finished product, effective date history | `PageShell` + `DocumentFormLayout` | CFO only | 4 |
| **Workshops** | `/workshops/production` | Workshop Production | `CFO`, `A2` | Touch net-weight mode (`Live Tare Calculator`) or direct count; auto-deducts **Workshop Custody** | Full-page `DocumentFormLayout` | Cost masked for `A2` | 4 |
| **Workshops** | `/workshops/custody` | Workshop Custody Balances | `CFO`, `A2` | Live raw **Item** balances per **Workshop** + temporary negative-balance alerts | `PageShell` + `ErpDataTable` | Cost masked for `A2` | 4 |
| **Workshops** | `/workshops/waste` | Workshop Waste | `CFO`, `A2` | Submit reasoned **Waste** entries (requires **CFO** approval for `A2`; direct for `CFO`) | `PageShell` + `DocumentFormLayout` | Cost masked for `A2` | 4 |
| **Workshops** | `/workshops/stock-counts` | Random Workshop Count (7% Rule) | `CFO` | Count vs. theoretical balance, **Waste Deviation** %, >7% alert, automatic **Reconciliation Entry** | Full-page `DocumentFormLayout` | CFO only | 4 |
| **Showrooms** | `/showrooms/receipts` | Showroom Receipts | `CFO`, `A2` | Goods delivered from **Workshops** & ready goods from **Main Warehouse** + outgoing **Trays** | Full-page `DocumentFormLayout` | Prices masked for `A2` | 4 |
| **Showrooms** | `/showrooms/trays` | Tray Custody & Returns | `CFO`, `A2` | Unreturned **Tray** balances per **Showroom** & tray type + empty tray return registration | `PageShell` + `ErpDataTable` + `Sheet` | N/A | 4 |
| **Finance** | `/finance/profitability` | Profit Level 1 & Level 2 | `CFO` | Per-**Workshop** profitability, **Showroom** withdrawals, consolidated company net profit (no double-counting) | `PageShell` + KPI + `ErpDataTable` | CFO only | 5 |
| **Finance** | `/finance/expenses` | Monthly Expenses | `CFO` | Monthly operating expenses per **Workshop** + general overhead | `PageShell` + `ErpDataTable` + `Dialog` | CFO only | 5 |
| **Finance** | `/finance/manual-costs` | Manual Cost Overrides | `CFO` | Set **Manual Cost** per finished product (replaces **Recipe**+`WAC` in profit reports) | `PageShell` + `ErpDataTable` + `Dialog` | CFO only | 5 |
| **Finance** | `/finance/forecasts` | Historical Sales & What-If | `CFO` | `HistoricalSalesReference` import/entry, seasonal forecasts, price/expense What-If simulator | `PageShell` + `DataView` | CFO only | 5 |
| **Finance** | `/finance/reports` | Mandatory Reports & PDF | `CFO` | Item sales, **Workshop** sales vs. warehouse withdrawals, **Tray** summary, `QuestPDF` branded export | `PageShell` + `ErpDataTable` | CFO only | 5 |
| **Admin** | `/admin/settings` | System Settings | `CFO` | Branding, currency decimals, 7% **Waste Threshold**, 24h window, labels, feature flags | `PageShell` + `FormField` | CFO only | 1–2 |
| **Admin** | `/settings/units` | Measurement Units | `CFO` | **Base Unit** & **Purchase Unit** master list (`GET`/`POST /api/units`; `/admin/units` redirects here) | `PageShell` + `ErpDataTable` + `Dialog` | N/A | 1 |
| **Admin** | `/admin/places` | Workshops & Showrooms | `CFO` | Dynamic creation & activation of **Workshops** and **Showrooms** | `PageShell` + `ErpDataTable` + `Dialog` | N/A | 2 |
| **Admin** | `/admin/tray-types` | Tray Types & Tare Weights | `CFO` | Define **Tray** types & empty **Tare Weight** (e.g., round 2 kg, square 1.5 kg) | `PageShell` + `ErpDataTable` + `Dialog` | N/A | 4 |
| **Admin** | `/admin/suppliers` | Suppliers | `CFO`, `A1` | Supplier directory for **Purchase Invoices** | `PageShell` + `ErpDataTable` + `Dialog` | N/A | 3 |
| **Admin** | `/admin/users` | Users & Live RBAC | `CFO` | Pre-approve Gmail accounts, disable users, edit live permissions (instant cache eviction) | `PageShell` + `ErpDataTable` + `Sheet` | CFO only | 2 |
| **Admin** | `/admin/period-close` | Period Close | `CFO` | Monthly **Period Close** lock blocking edits/replays in closed periods | `PageShell` + `ConfirmOrApproveDialog` | CFO only | 2 |
| **Admin** | `/admin/audit-log` | Audit Log | `CFO` | Filterable before/after change history for every write & approval | `PageShell` + `ErpDataTable` | CFO only | 2 |
| **AI** | *(Header Drawer)* | AI Assistant & Wallet | `CFO` (+ permitted `A1`/`A2`) | 10 advisory/action tasks, token-spend wallet bar (`\$5/\$10/\$20`), human-confirmed **Proposal Diff Cards** | Slide-over Drawer + `ConfirmOrApproveDialog` | Server-enforced | 6 |

### العربية (AR)

| القسم | المسار (`Route`) | الشاشة | الأدوار الافتراضية | المحتوى والإجراءات الأساسية | القالب / الأسلوب | حجب الأسعار | المرحلة |
|---|---|---|---|---|---|---|---|
| **الدخول** | `/login` | الدخول الموحد | عام | هوية المنشأة + زر واحد فقط «تسجيل الدخول بواسطة Google» | بطاقة دخول وسطية | لا ينطبق | 2 |
| **الدخول** | `/unauthorized` | غير مصرح بالدخول | حساب غير مدعو/معطّل | رسالة عربية واضحة + زر «تجربة حساب Google آخر» | بطاقة تنبيه | لا ينطبق | 2 |
| **التطوير** | `/dev/ui-kit` | الكتالوج الحي | تطوير فقط (`DEV`) | اللبنات الأساسية، القوالب، `<Money />`، وفحص `unslop` للعربية | معرض تطويري | يعرض الحالتين | 1 |
| **القيادة** | `/dashboard` | لوحة القيادة | `CFO` | ملخص الربحية، تنبيهات الهدر >7% والحد الأدنى، وعدّاد الموافقات المعلقة | `PageShell` + بطاقات KPI | المدير المالي فقط | 2–5 |
| **القيادة** | `/approvals` | صندوق الموافقات | `CFO` | **طلبات الموافقة** المعلقة (>24 ساعة، تعديل/إلغاء مستند مقفل، تالف، جرد) بمقارنة قبل/بعد ووقت الجهاز | `PageShell` + `ErpDataTable` + `ConfirmOrApproveDialog` | المدير المالي فقط | 2 |
| **القيادة** | `/notifications` | الإشعارات وطلباتي | `CFO`, `A1`, `A2` | للمدير: تبويبات التنبيهات وحركات الموظفين · للمساعدين: حالة طلباتهم (`قيد الانتظار/مقبول/مرفوض + السبب`) | `PageShell` + `DataView` | محجوب لـ `A1`/`A2` | 2 |
| **المخزن** | `/warehouse/items` | دليل الأصناف والأرصدة | `CFO`, `A1` | ~325 صنفاً، الوحدة الأساسية ووحدات الشراء، معالج استيراد إكسل، شارات الحد الأدنى | `PageShell` + `ErpDataTable` + `Sheet` | `WAC` محجوب لـ `A1` | 3 |
| **المخزن** | `/warehouse/purchases` | فواتير الشراء | `CFO`, `A1` | جدول الفواتير، عارض PDF/الصور المؤرشفة، زرا «فاتورة جديدة» و«استيراد بالـ AI» | `PageShell` + `ErpDataTable` | المبالغ محجوبة لـ `A1` | 3 |
| **المخزن** | `/warehouse/purchases/new` | إنشاء/عرض فاتورة شراء | `CFO`, `A1` | المورد، التاريخ، السطور (وحدة شراء، كمية، **بونص**، إجمالي)، رفع المرفق، حفظ مسودة تلقائي | صفحة كاملة `DocumentFormLayout` | حسب الصلاحية | 3 |
| **المخزن** | `/warehouse/purchases/ai-studio` | استوديو فواتير الـ AI | `CFO`, `A1` (بصلاحية) | شاشة مقسومة: عارض الفاتورة + خطوة 1 (مطابقة الموجود وتعريف الجديد) ← خطوة 2 (ترحيل الفاتورة) | شاشة مقسومة كاملة | مفروض على الخادم | 6 |
| **المخزن** | `/warehouse/issues` | الصرف المخزني | `CFO`, `A1` | عرض وتسجيل **الصرف** من المخزن الرئيسي للمشاغل والمعارض (يمنع الرصيد السالب) | `PageShell` + `DocumentFormLayout` | التكلفة محجوبة لـ `A1` | 3 |
| **المخزن** | `/warehouse/stock-counts` | جرد المخزن وتقارير إكسل | `CFO` | **جرد** المخزن و**قيد التسوية**، الجرد التاريخي لأي تاريخ (إكسل)، ومقترح الشراء | `PageShell` + `DocumentFormLayout` | المدير المالي فقط | 3 |
| **المشاغل** | `/workshops/recipes` | الوصفات المؤرخة (`BOM`) | `CFO` | وصفات الخامات المفككة المؤرخة لكل منتج جاهز وسجل إصداراتها | `PageShell` + `DocumentFormLayout` | المدير المالي فقط | 4 |
| **المشاغل** | `/workshops/production` | تسجيل إنتاج المشاغل | `CFO`, `A2` | شاشة لمسية بنمط الوزن الصافي (`حاسبة الصواني اللحظية`) أو العدد المباشر مع خصم **ذمة المشغل** | صفحة كاملة `DocumentFormLayout` | التكلفة محجوبة لـ `A2` | 4 |
| **المشاغل** | `/workshops/custody` | أرصدة ذمة المشاغل | `CFO`, `A2` | أرصدة الخامات في ذمة كل مشغل + تنبيهات السالب المؤقت | `PageShell` + `ErpDataTable` | التكلفة محجوبة لـ `A2` | 4 |
| **المشاغل** | `/workshops/waste` | تالف المشغل | `CFO`, `A2` | رفع قيود **التالف** المسببة (تحتاج موافقة لـ `A2`؛ وتُعتمد مباشرة لـ `CFO`) | `PageShell` + `DocumentFormLayout` | التكلفة محجوبة لـ `A2` | 4 |
| **المشاغل** | `/workshops/stock-counts` | الجرد العشوائي وقاعدة 7% | `CFO` | الجرد مقابل الرصيد النظري، **نسبة الانحراف**، تنبيه >7%، و**قيد التسوية** التلقائي | صفحة كاملة `DocumentFormLayout` | المدير المالي فقط | 4 |
| **المعارض** | `/showrooms/receipts` | استلام المعارض | `CFO`, `A2` | تسجيل استلام المعرض من المشاغل والبضاعة الجاهزة من المخزن + **الصواني** الخارجة | صفحة كاملة `DocumentFormLayout` | الأسعار محجوبة لـ `A2` | 4 |
| **المعارض** | `/showrooms/trays` | عهدة واسترداد الصواني | `CFO`, `A2` | رصيد **الصواني** غير المستردة لكل معرض ونوع صينية + تسجيل استرداد الصواني الفارغة | `PageShell` + `ErpDataTable` + `Sheet` | لا ينطبق | 4 |
| **المالية** | `/finance/profitability` | الربحية (المستوى 1 و2) | `CFO` | ربحية كل مشغل، مسحوبات كل معرض، وصافي الربح الموحد للمنشأة (بلا ازدواجية) | `PageShell` + KPI + `ErpDataTable` | المدير المالي فقط | 5 |
| **المالية** | `/finance/expenses` | المصاريف الشهرية | `CFO` | المصاريف التشغيلية الشهرية لكل مشغل والمصاريف العامة | `PageShell` + `ErpDataTable` + `Dialog` | المدير المالي فقط | 5 |
| **المالية** | `/finance/manual-costs` | التكلفة اليدوية | `CFO` | تعيين **التكلفة اليدوية** للمنتج الجاهز (تحل محل الوصفة + `WAC` في تقارير الربحية) | `PageShell` + `ErpDataTable` + `Dialog` | المدير المالي فقط | 5 |
| **المالية** | `/finance/forecasts` | المبيعات التاريخية والتوقعات | `CFO` | استيراد/إدخال `HistoricalSalesReference`، التوقعات الموسمية، ومحاكي `What-If` | `PageShell` + `DataView` | المدير المالي فقط | 5 |
| **المالية** | `/finance/reports` | التقارير الإلزامية و`PDF` | `CFO` | مبيعات الأصناف، مبيعات المشغل مقابل مسحوباته، ملخص الصواني، وتصدير `QuestPDF` بهوية المنشأة | `PageShell` + `ErpDataTable` | المدير المالي فقط | 5 |
| **الإدارة** | `/admin/settings` | إعدادات المنشأة | `CFO` | الهوية، الخانات العشرية، نسبة 7%، مهلة 24 ساعة، مسميات الكيانات، ومفاتيح الميزات | `PageShell` + `FormField` | المدير المالي فقط | 1–2 |
| **الإدارة** | `/settings/units` | وحدات القياس | `CFO` | دليل الوحدات الأساسية ووحدات الشراء (`GET`/`POST /api/units`؛ المسار `/admin/units` يحوّل هنا تلقائياً) | `PageShell` + `ErpDataTable` + `Dialog` | لا ينطبق | 1 |
| **الإدارة** | `/admin/places` | المشاغل والمعارض | `CFO` | إضافة وتفعيل **المشاغل** و**المعارض** ديناميكياً | `PageShell` + `ErpDataTable` + `Dialog` | لا ينطبق | 2 |
| **الإدارة** | `/admin/tray-types` | أنواع الصواني والأوزان | `CFO` | تعريف أنواع **الصواني** و**وزنها الفارغ** (مثل دائرية 2 كغ، مربعة 1.5 كغ) | `PageShell` + `ErpDataTable` + `Dialog` | لا ينطبق | 4 |
| **الإدارة** | `/admin/suppliers` | الموردون | `CFO`, `A1` | دليل الموردين لفواتير الشراء | `PageShell` + `ErpDataTable` + `Dialog` | لا ينطبق | 3 |
| **الإدارة** | `/admin/users` | المستخدمون والصلاحيات الحية | `CFO` | إضافة بريد Google المصرح له، تعطيل الحسابات، وتعديل الصلاحيات الحية فورياً | `PageShell` + `ErpDataTable` + `Sheet` | المدير المالي فقط | 2 |
| **الإدارة** | `/admin/period-close` | إقفال الفترة | `CFO` | تنفيذ **إقفال الفترة** الشهري لمنع أي تعديل أو إعادة احتساب داخل الأشهر المقفلة | `PageShell` + `ConfirmOrApproveDialog` | المدير المالي فقط | 2 |
| **الإدارة** | `/admin/audit-log` | سجل التدقيق | `CFO` | سجل تاريخي قابل للفلترة (قبل/بعد) لكل عملية كتابة وموافقة | `PageShell` + `ErpDataTable` | المدير المالي فقط | 2 |
| **الـ AI** | *(درج علوي)* | الوكيل الذكي والمحفظة | `CFO` (والمخولون) | المهام الاستشارية الـ 10، شريط محفظة الرصيد (`\$5/\$10/\$20`)، وبطاقات التأكيد البشري | درج منزلق + `ConfirmOrApproveDialog` | مفروض على الخادم | 6 |

---

## 5. Handoff Note for Dev Bilal (Milestone 2 Auth Alignment) / ملاحظة تنسيق لـ Dev Bilal (مصادقة المرحلة 2)

### English (EN)
Switching `/login` to **Google Sign-In only** simplifies Milestone 2 on the backend: User Management stores pre-approved Gmail addresses (`Email`, `Name`, `Role`, `IsActive`) with no password creation/reset flows; `Erp.Api` verifies the Firebase Google ID token, matches the verified email against the active SQL allowlist, and returns `403` (`USER_NOT_INVITED` or `USER_DISABLED`) for unauthorized accounts.

### العربية (AR)
اعتماد **الدخول بحساب Google فقط** يبسّط المرحلة 2 في الخلفية: شاشة المستخدمين تحفظ بريد Gmail المصرح له (`Email`, `Name`, `Role`, `IsActive`) دون الحاجة لإنشاء أو إعادة تعيين كلمات مرور؛ ويتحقق `Erp.Api` من توكن Google عبر Firebase ثم يطابق البريد مع القائمة المفعّلة في SQL ويُرجع `403` (`USER_NOT_INVITED` أو `USER_DISABLED`) لأي حساب غير مصرح له.
