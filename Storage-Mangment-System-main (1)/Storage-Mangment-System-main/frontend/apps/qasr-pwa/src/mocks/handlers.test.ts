import { createErpSdk } from "@erp/sdk";
import { setupServer } from "msw/node";
import { afterAll, afterEach, beforeAll, describe, expect, it } from "vitest";
import { createM1ContractHandlers } from "./handlers";

const API_BASE = "http://localhost:5000";
const server = setupServer();

beforeAll(() => server.listen());
afterEach(() => server.resetHandlers());
afterAll(() => server.close());

describe("Milestone 1 MSW contract mocks", () => {
  it("supports bootstrap, unit listing, idempotent create replay, and Arabic duplicate detection", async () => {
    server.use(...createM1ContractHandlers(API_BASE));
    const sdk = createErpSdk({ baseUrl: API_BASE });

    const bootstrap = await sdk.settings.bootstrap();
    expect(bootstrap.settings.currencyCode).toBe("JOD");
    expect(sdk.clock.isSynced()).toBe(true);

    const initialUnits = await sdk.units.list();
    expect(initialUnits.length).toBeGreaterThanOrEqual(4);

    // Create with explicit Idempotency-Key and replay it
    const key = "12345678-1234-4123-8123-1234567890ab";
    const createdFirst = await sdk.units.create(
      { name: "أوقية", symbol: "أوقية" },
      { idempotencyKey: key },
    );
    const createdReplay = await sdk.units.create(
      { name: "أوقية", symbol: "أوقية" },
      { idempotencyKey: key },
    );

    expect(createdReplay).toEqual(createdFirst);
    expect((await sdk.units.list()).length).toBe(initialUnits.length + 1);

    // Arabic-normalized duplicate ("اوقيه" matches "أوقية") → 409 DUPLICATE_NAME
    await expect(
      sdk.units.create({ name: "اوقيه", symbol: "اوقيه" }),
    ).rejects.toMatchObject({
      status: 409,
      code: "DUPLICATE_NAME",
    });
  });
});
