Status: ready-for-agent

# 06: Live OpenAPI Seam & Milestone 1 End-to-End Exit Gate / الربط الحي مع الواجهة وبوابة خروج المرحلة 1

**Blocked by / تعتمد على:** `04: End-to-End Units Slice & Arabic Duplicate Guard`, `05: Resale Deploy Template & Daily Backup Skeleton` (+ Dev Musab's Ticket `06`)

## What to build / المطلوب بناؤه

### English (EN)
Satisfy the mandatory **Milestone 1 End-to-End Exit Gate** defined in `docs/architecture/unified-roadmap.md` together with **Dev Musab**: verify clean migrations + seeding on an empty SQL Server container, confirm `pnpm gen:api` against live `http://localhost:5000/openapi/v1.json` compiles with zero errors, verify all Milestone 1 E2E scenarios with `VITE_USE_MOCKS=false`, and update Milestone 1 status to `done` across project docs.

### العربية (AR)
اجتياز **بوابة الخروج الشاملة للمرحلة 1 (`End-to-End Exit Gate`)** المحددة في `docs/architecture/unified-roadmap.md` بالتعاون مع **Dev Musab**: التحقق من تطبيق الـ Migrations والزرع على حاوية SQL Server فارغة، ونجاح `pnpm gen:api` من `http://localhost:5000/openapi/v1.json` الحي بصفر أخطاء، واجتياز جميع سيناريوهات E2E الحية مع `VITE_USE_MOCKS=false`، وتحديث حالة المرحلة 1 إلى `done` في وثائق المشروع.

## Acceptance criteria / معايير القبول

### English (EN)
- [ ] Dropping and recreating the local Docker SQL Server database applies all EF Core migrations and `DefaultDataSeeder` cleanly on first startup.
- [ ] `dotnet test` passes 100% (unit + HTTP integration seams) with zero skipped tests.
- [ ] Live `http://localhost:5000/openapi/v1.json` passes `pnpm gen:api` in `frontend/` and `qasr-pwa` (`VITE_USE_MOCKS=false`) passes all 4 E2E Exit Gate 1 checks (bootstrap, unit creation + reload persistence, `DUPLICATE_NAME`, and `Idempotency-Key` replay).
- [ ] Milestone 1 status is updated to `done` in `docs/architecture/unified-roadmap.md` and `AGENTS.md`.
 
### العربية (AR)
- [ ] عند حذف وإعادة إنشاء قاعدة SQL Server في Docker تُطبَّق جميع الـ Migrations و`DefaultDataSeeder` بنظافة عند أول تشغيل.
- [ ] تنجح `dotnet test` بنسبة 100% (اختبارات الوحدة والتكامل) دون أي اختبارات متجاهلة.
- [ ] يجتاز `/openapi/v1.json` الحي أمر `pnpm gen:api` في `frontend/` وتجتاز `qasr-pwa` (`VITE_USE_MOCKS=false`) جميع فحوصات بوابة E2E للمرحلة 1 الأربعة.
- [ ] تُحدَّث حالة المرحلة 1 إلى `done` في `docs/architecture/unified-roadmap.md` و`AGENTS.md`.
