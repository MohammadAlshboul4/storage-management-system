import { describe, expect, it } from "vitest";
import { createErpSdk } from "./index.js";

describe("@erp/sdk core", () => {
  it("normalizes trailing slashes on baseUrl and creates a headless client", () => {
    const sdk = createErpSdk({ baseUrl: "http://localhost:5000/" });
    expect(sdk.baseUrl).toBe("http://localhost:5000");
    expect(sdk.clock.isSynced()).toBe(false);
  });
});
