# Issue Tracker: Local Markdown / متتبع التذاكر: ملفات Markdown محلية

### English (EN)
Issues and specs for this repo live as markdown files in `.scratch/` (created when needed).

#### Conventions
- One feature per directory: `.scratch/<feature-slug>/`
- Spec: `.scratch/<feature-slug>/spec.md`
- Implementation tickets: one file per ticket at `.scratch/<feature-slug>/issues/<NN>-<slug>.md`, numbered from `01`
- Record state near the top of each ticket: `Status: open | in-progress | done`
- Append comments at the bottom under `## Comments`

#### When a skill says "publish to the issue tracker"
Create a new file under `.scratch/<feature-slug>/` (creating the directory if needed).

#### When a skill says "fetch the relevant ticket"
Read the file at the referenced path (or the issue number provided by the user).

---

### العربية (AR)
تُحفظ التذاكر والمواصفات لهذا المستودع كملفات Markdown داخل مجلد `.scratch/` (يُنشأ عند الحاجة).

#### القواعد المتبعة
- مجلد واحد لكل ميزة: `.scratch/<feature-slug>/`
- ملف المواصفات: `.scratch/<feature-slug>/spec.md`
- تذاكر التنفيذ: ملف واحد لكل تذكرة في `.scratch/<feature-slug>/issues/<NN>-<slug>.md`، مرقّمة بدءاً من `01`
- تُكتب الحالة في أعلى كل تذكرة: `Status: open | in-progress | done`
- تُضاف التعليقات في أسفل الملف تحت `## Comments`

#### عندما تطلب مهارة «النشر في متتبع التذاكر» ("publish to the issue tracker")
أنشئ ملفاً جديداً داخل `.scratch/<feature-slug>/` (مع إنشاء المجلد عند الحاجة).

#### عندما تطلب مهارة «جلب التذكرة المعنية» ("fetch the relevant ticket")
اقرأ الملف في المسار المشار إليه (أو رقم التذكرة الذي يقدمه المستخدم).
