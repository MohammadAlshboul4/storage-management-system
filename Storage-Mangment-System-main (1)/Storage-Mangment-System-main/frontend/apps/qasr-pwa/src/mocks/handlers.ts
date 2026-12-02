import {
  normalizeArabic,
  type BootstrapResponse,
  type CreateUnitRequest,
  type UnitDto,
} from "@erp/sdk";
import { http, HttpResponse } from "msw";

const GUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export function createM1ContractHandlers(apiBaseUrl = "http://localhost:5000") {
  const base = apiBaseUrl.replace(/\/+$/, "");

  const units: UnitDto[] = [
    { id: 1, name: "كيلوغرام", symbol: "كغ", isActive: true },
    { id: 2, name: "غرام", symbol: "غ", isActive: true },
    { id: 3, name: "قطعة", symbol: "قطعة", isActive: true },
    { id: 4, name: "كرتونة", symbol: "كرتونة", isActive: true },
  ];

  const idempotencyCache = new Map<
    string,
    { status: number; body: UnitDto }
  >();

  return [
    http.get(`${base}/api/settings/bootstrap`, () => {
      const payload: BootstrapResponse = {
        settings: {
          companyName: "مخابز وحلويات القصر الشرقي",
          currencyCode: "JOD",
          currencyDecimals: 3,
          workshopLabel: "مشغل",
          showroomLabel: "معرض",
          backEntryWindowHours: 24,
          wasteThresholdPercent: 7,
          featureFlags: {
            trayCustody: true,
            aiAgent: false,
            offline: false,
          },
          logoUrl: null,
        },
        serverTimeUtc: new Date().toISOString(),
      };
      return HttpResponse.json(payload);
    }),

    http.get(`${base}/api/units`, () => {
      return HttpResponse.json([...units]);
    }),

    http.post(`${base}/api/units`, async ({ request }) => {
      const idempotencyKey = request.headers.get("Idempotency-Key");
      const clientCreatedAt = request.headers.get("X-Client-Created-At");

      if (!idempotencyKey || !GUID_REGEX.test(idempotencyKey)) {
        return HttpResponse.json(
          {
            status: 400,
            detail: "ترويسة Idempotency-Key مفقودة أو غير صالحة.",
            code: "INVALID_IDEMPOTENCY_KEY",
          },
          {
            status: 400,
            headers: { "Content-Type": "application/problem+json" },
          },
        );
      }

      if (!clientCreatedAt || Number.isNaN(Date.parse(clientCreatedAt))) {
        return HttpResponse.json(
          {
            status: 400,
            detail: "ترويسة X-Client-Created-At مفقودة أو غير صالحة.",
            code: "INVALID_CLIENT_TIMESTAMP",
          },
          {
            status: 400,
            headers: { "Content-Type": "application/problem+json" },
          },
        );
      }

      const cached = idempotencyCache.get(idempotencyKey);
      if (cached) {
        return HttpResponse.json(cached.body, { status: cached.status });
      }

      const body = (await request.json()) as Partial<CreateUnitRequest>;
      const name = typeof body.name === "string" ? body.name.trim() : "";
      const symbol = typeof body.symbol === "string" ? body.symbol.trim() : "";

      const errors: Record<string, string[]> = {};
      if (!name) {
        errors["name"] = ["اسم الوحدة مطلوب."];
      }
      if (!symbol) {
        errors["symbol"] = ["رمز الوحدة مطلوب."];
      }

      if (Object.keys(errors).length > 0) {
        return HttpResponse.json(
          {
            status: 400,
            detail: "يرجى تصحيح الحقول المطلوبة.",
            code: "VALIDATION_ERROR",
            errors,
          },
          {
            status: 400,
            headers: { "Content-Type": "application/problem+json" },
          },
        );
      }

      const normalized = normalizeArabic(name);
      const duplicate = units.some(
        (existing) => normalizeArabic(existing.name) === normalized,
      );
      if (duplicate) {
        return HttpResponse.json(
          {
            status: 409,
            detail: "وحدة القياس مسجلة مسبقاً.",
            code: "DUPLICATE_NAME",
          },
          {
            status: 409,
            headers: { "Content-Type": "application/problem+json" },
          },
        );
      }

      const created: UnitDto = {
        id: units.length + 1,
        name,
        symbol,
        isActive: true,
      };
      units.push(created);
      idempotencyCache.set(idempotencyKey, { status: 201, body: created });

      return HttpResponse.json(created, { status: 201 });
    }),
  ];
}
