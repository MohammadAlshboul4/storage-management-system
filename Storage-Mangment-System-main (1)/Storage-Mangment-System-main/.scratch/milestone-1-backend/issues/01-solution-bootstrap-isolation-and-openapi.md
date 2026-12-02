Status: done

# 01: Solution Bootstrap, Environment Isolation & OpenAPI Smoke / تأسيس الحل وعزل البيئة واختبار OpenAPI

**Blocked by / تعتمد على:** None (can start immediately) / لا شيء (تبدأ فوراً)

## What to build / المطلوب بناؤه

### English (EN)
A runnable `.NET 10` backend solution (`Erp.slnx` with strictly `Erp.Core`, `Erp.Api`, and `Erp.Tests` per ADR-0003) with full dependency and environment isolation (`global.json`, `.config/dotnet-tools.json` for local `dotnet-ef`, `Directory.Packages.props` with lock files, and `docker-compose.dev.yml` for local SQL Server 2022). `Erp.Api` boots on `http://localhost:5000` with `/openapi/v1.json`, Scalar UI, Serilog structured logging, CORS, and a passing `Erp.Tests` HTTP smoke test.

### العربية (AR)
حل خلفية عامل على `.NET 10` (`Erp.slnx` بثلاثة مشاريع فقط: `Erp.Core` و`Erp.Api` و`Erp.Tests` وفق ADR-0003) مع عزل كامل للتبعيات والبيئة (`global.json`، `.config/dotnet-tools.json` لتشغيل `dotnet-ef` محلياً، `Directory.Packages.props` مع ملفات الـ Lock، و`docker-compose.dev.yml` لحاوية SQL Server 2022 محلية). يقلع `Erp.Api` على `http://localhost:5000` مع `/openapi/v1.json` و`Scalar` و`Serilog` و`CORS` واختبار Smoke ناجح في `Erp.Tests`.

## Acceptance criteria / معايير القبول

### English (EN)
- [x] `backend/` contains `Erp.slnx`, `Erp.Core`, `Erp.Api`, `Erp.Tests`, `global.json`, `.config/dotnet-tools.json` (pinning `dotnet-ef`), `Directory.Packages.props`, and `docker-compose.dev.yml` (SQL Server 2022).
- [x] `dotnet tool restore`, `dotnet restore`, `dotnet build`, and `dotnet test` all succeed cleanly with zero warnings treated as errors or forbidden packages (no MediatR, AutoMapper, FluentValidation, or Generic Repository).
- [x] `Erp.Api` listens on `http://localhost:5000` in Development, configures Serilog + CORS, and serves valid OpenAPI JSON at `/openapi/v1.json` plus Scalar UI.
- [x] An xUnit HTTP integration test (`WebApplicationFactory`) verifies `GET /openapi/v1.json` returns `200 OK` and `GET /health` returns `200 OK`.

### العربية (AR)
- [x] يحتوي `backend/` على `Erp.slnx` و`Erp.Core` و`Erp.Api` و`Erp.Tests` و`global.json` و`.config/dotnet-tools.json` (لتثبيت `dotnet-ef`) و`Directory.Packages.props` و`docker-compose.dev.yml` (لحاوية SQL Server 2022).
- [x] تنجح أوامر `dotnet tool restore` و`dotnet restore` و`dotnet build` و`dotnet test` بنظافة وبصفر حزم محظورة (`MediatR`، `AutoMapper`، `FluentValidation`، أو `Generic Repository`).
- [x] يعمل `Erp.Api` على `http://localhost:5000` في بيئة التطوير مع `Serilog` و`CORS` ويعرض عقداً صالحاً على `/openapi/v1.json` مع واجهة `Scalar`.
- [x] يتحقق اختبار تكامل `xUnit` (`WebApplicationFactory`) من نجاح `GET /openapi/v1.json` و`GET /health` باستجابة `200 OK`.
