import { http, HttpResponse } from "msw";
import { setupServer } from "msw/node";
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { createErpSdk } from "./http-client.js";
import { ErpApiError } from "./problem-details.js";

const API_BASE = "http://localhost:5000";
const server = setupServer();

beforeAll(() => server.listen());
afterEach(() => server.resetHandlers());
afterAll(() => server.close());

describe("createErpSdk transport", () => {
  it("fetches bootstrap settings and syncs ServerClock", async () => {
    server.use(
      http.get(`${API_BASE}/api/settings/bootstrap`, () =>
        HttpResponse.json({
          settings: {
            companyName: "مخابز وحلويات القصر الشرقي",
            currencyCode: "JOD",
            currencyDecimals: 3,
            workshopLabel: "مشغل",
            showroomLabel: "معرض",
            backEntryWindowHours: 24,
            wasteThresholdPercent: 7,
            featureFlags: { trayCustody: true, aiAgent: false, offline: false },
            logoUrl: null,
          },
          serverTimeUtc: "2026-11-30T10:00:00Z",
        }),
      ),
    );

    const sdk = createErpSdk({
      baseUrl: `${API_BASE}/`,
      nowProvider: () => Date.parse("2026-11-20T00:00:00Z"),
    });

    const result = await sdk.settings.bootstrap();
    expect(result.settings.currencyCode).toBe("JOD");
    expect(sdk.clock.isSynced()).toBe(true);
    expect(sdk.clock.todayAmman()).toBe("2026-11-30");
  });

  it("injects Idempotency-Key and X-Client-Created-At strictly as HTTP headers on writes and preserves them on retry", async () => {
    const capturedRequests: Array<{
      idempotencyKey: string | null;
      clientCreatedAt: string | null;
      body: Record<string, unknown>;
    }> = [];

    server.use(
      http.post(`${API_BASE}/api/units`, async ({ request }) => {
        const body = (await request.json()) as Record<string, unknown>;
        capturedRequests.push({
          idempotencyKey: request.headers.get("Idempotency-Key"),
          clientCreatedAt: request.headers.get("X-Client-Created-At"),
          body,
        });
        return HttpResponse.json(
          { id: 10, name: body["name"], symbol: body["symbol"], isActive: true },
          { status: 201 },
        );
      }),
    );

    const fixedKey = "11111111-2222-4333-8444-555555555555";
    const sdk = createErpSdk({
      baseUrl: API_BASE,
      generateIdempotencyKey: () => fixedKey,
      nowProvider: () => Date.parse("2026-11-30T12:00:00Z"),
    });

    // Auto-generated headers
    const created = await sdk.units.create({ name: "كيلوغرام", symbol: "كغ" });
    expect(created.id).toBe(10);

    // Retry preserving explicit key & timestamp
    const retryKey = "aaaaaaaa-bbbb-4ccc-8ddd-eeeeeeeeeeee";
    const retryTime = "2026-11-30T11:55:00.000Z";
    await sdk.units.create(
      { name: "كيلوغرام", symbol: "كغ" },
      { idempotencyKey: retryKey, clientCreatedAt: retryTime },
    );
    await sdk.units.create(
      { name: "كيلوغرام", symbol: "كغ" },
      { idempotencyKey: retryKey, clientCreatedAt: retryTime },
    );

    expect(capturedRequests).toHaveLength(3);

    const first = capturedRequests[0]!;
    expect(first.idempotencyKey).toBe(fixedKey);
    expect(first.clientCreatedAt).toBe("2026-11-30T12:00:00.000Z");
    expect(first.body).toEqual({ name: "كيلوغرام", symbol: "كغ" });
    expect("idempotencyKey" in first.body).toBe(false);
    expect("clientCreatedAt" in first.body).toBe(false);

    expect(capturedRequests[1]!.idempotencyKey).toBe(retryKey);
    expect(capturedRequests[2]!.idempotencyKey).toBe(retryKey);
    expect(capturedRequests[1]!.clientCreatedAt).toBe(retryTime);
    expect(capturedRequests[2]!.clientCreatedAt).toBe(retryTime);
  });

  it("maps 400 validation errors, 401, 403 (with onForbidden), and 409 DUPLICATE_NAME into ErpApiError", async () => {
    const onForbidden = vi.fn();
    const onUnauthorized = vi.fn();
    const sdk = createErpSdk({
      baseUrl: API_BASE,
      onForbidden,
      onUnauthorized,
    });

    // 400 Validation ProblemDetails
    server.use(
      http.post(`${API_BASE}/api/units`, () =>
        HttpResponse.json(
          {
            title: "One or more validation errors occurred.",
            status: 400,
            detail: "يرجى تصحيح الحقول المطلوبة.",
            code: "VALIDATION_ERROR",
            errors: { name: ["اسم الوحدة مطلوب."] },
          },
          { status: 400, headers: { "Content-Type": "application/problem+json" } },
        ),
      ),
    );
    await expect(sdk.units.create({ name: "", symbol: "" })).rejects.toMatchObject({
      name: "ErpApiError",
      status: 400,
      code: "VALIDATION_ERROR",
      detail: "يرجى تصحيح الحقول المطلوبة.",
      fieldErrors: { name: ["اسم الوحدة مطلوب."] },
    });

    // 401 Unauthorized
    server.use(
      http.get(`${API_BASE}/api/units`, () =>
        HttpResponse.json(
          { status: 401, detail: "انتهت صلاحية الجلسة.", code: "UNAUTHORIZED" },
          { status: 401 },
        ),
      ),
    );
    await expect(sdk.units.list()).rejects.toBeInstanceOf(ErpApiError);
    expect(onUnauthorized).toHaveBeenCalledTimes(1);

    // 403 Forbidden
    server.use(
      http.get(`${API_BASE}/api/units`, () =>
        HttpResponse.json(
          { status: 403, detail: "الصلاحية ملغاة.", code: "FORBIDDEN" },
          { status: 403 },
        ),
      ),
    );
    await expect(sdk.units.list()).rejects.toMatchObject({
      status: 403,
      code: "FORBIDDEN",
      detail: "الصلاحية ملغاة.",
    });
    expect(onForbidden).toHaveBeenCalledTimes(1);

    // 409 Conflict (DUPLICATE_NAME)
    server.use(
      http.post(`${API_BASE}/api/units`, () =>
        HttpResponse.json(
          {
            status: 409,
            detail: "وحدة القياس مسجلة مسبقاً.",
            extensions: { code: "DUPLICATE_NAME" },
          },
          { status: 409, headers: { "Content-Type": "application/problem+json" } },
        ),
      ),
    );
    await expect(
      sdk.units.create({ name: "كيلو", symbol: "كغ" }),
    ).rejects.toMatchObject({
      status: 409,
      code: "DUPLICATE_NAME",
      detail: "وحدة القياس مسجلة مسبقاً.",
    });
  });
});
