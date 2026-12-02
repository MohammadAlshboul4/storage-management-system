# Docker Secrets Template / قالب أسرار Docker

## English (EN)

Never commit real credentials or `secrets/` to Git (the `deploy/**/secrets/` path is ignored by `.gitignore`).

When provisioning a new customer VPS:

1. Copy `secrets.example/` to `secrets/` in the deployment directory:
   `cp -r secrets.example secrets`
2. Restrict permissions:
   `chmod 700 secrets && chmod 600 secrets/*`
3. Replace every `CHANGE_ME_*` placeholder with the customer's real credentials before running `docker compose up -d --build`.

## العربية (AR)

لا تقم أبداً برفع بيانات الاعتماد الحقيقية أو مجلد `secrets/` إلى Git (المسار `deploy/**/secrets/` مستثنى في `.gitignore`).

عند تجهيز خادم عميل جديد:

1. انسخ `secrets.example/` إلى `secrets/` داخل مجلد النشر:
   `cp -r secrets.example secrets`
2. قيّد صلاحيات الوصول:
   `chmod 700 secrets && chmod 600 secrets/*`
3. استبدل كل قيمة `CHANGE_ME_*` ببيانات العميل الحقيقية قبل تشغيل `docker compose up -d --build`.
