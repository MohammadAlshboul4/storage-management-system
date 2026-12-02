Status: ready-for-agent

# 05: Resale Deploy Template & Daily Backup Skeleton / قالب النشر القابل لإعادة البيع وهيكل النسخ الاحتياطي

**Blocked by / تعتمد على:** `01: Solution Bootstrap, Environment Isolation & OpenAPI Smoke`

## What to build / المطلوب بناؤه

### English (EN)
The production container and resale packaging skeleton: a multi-stage `Erp.Api` `Dockerfile` (using official `.NET 10` SDK/ASP.NET Linux images), `deploy/customer-template/` (`docker-compose.yml` for Caddy + API + SQL Server 2022 Express, `Caddyfile`, `.env.example`, `secrets.example/` with zero real secrets in Git), and `deploy/backup/backup.sh` for daily SQL Server `.bak` + archived files backups.

### العربية (AR)
هيكل الحاويات والتغليف القابل لإعادة البيع: ملف `Dockerfile` متعدد المراحل لـ `Erp.Api` (بصور `.NET 10` Linux الرسمية)، وقالب `deploy/customer-template/` (`docker-compose.yml` لـ Caddy وAPI وSQL Server 2022 Express، و`Caddyfile`، و`.env.example`، و`secrets.example/` بلا أي أسرار حقيقية في Git)، وسكربت `deploy/backup/backup.sh` للنسخ الاحتياطي اليومي للقاعدة والملفات.

## Acceptance criteria / معايير القبول

### English (EN)
- [ ] `docker build` succeeds cleanly for `Erp.Api/Dockerfile` using the pinned `.NET 10` Linux image and locked NuGet packages.
- [ ] `deploy/customer-template/` contains `docker-compose.yml`, `Caddyfile`, `.env.example`, and `secrets.example/` with zero hardcoded customer names or real secrets.
- [ ] `deploy/backup/backup.sh` includes both `sqlcmd BACKUP DATABASE` and invoice-files volume archival steps with clear retention parameters.
- [ ] `docker compose -f deploy/customer-template/docker-compose.yml config` validates syntax cleanly.
- [ ] Uncomment the `docker build` verification step for `Erp.Api/Dockerfile` in `.github/workflows/ci.yml`.

### العربية (AR)
- [ ] ينجح بناء `Erp.Api/Dockerfile` عبر `docker build` باستخدام صورة `.NET 10` Linux المثبّتة وحزم NuGet المقفلة.
- [ ] يحتوي `deploy/customer-template/` على `docker-compose.yml` و`Caddyfile` و`.env.example` و`secrets.example/` دون أي قيم عملاء ثابتة أو أسرار حقيقية.
- [ ] يشمل `deploy/backup/backup.sh` نسخ قاعدة SQL Server (`.bak`) وأرشفة مجلد ملفات الفواتير مع إعدادات الاحتفاظ.
- [ ] يجتاز `docker compose -f deploy/customer-template/docker-compose.yml config` فحص الصياغة بنجاح.
- [ ] فك تعليق خطوة فحص بناء `Erp.Api/Dockerfile` في `.github/workflows/ci.yml`.
