import { describe, expect, it } from "vitest";
import { ServerClock } from "./server-clock.js";

describe("ServerClock", () => {
  it("syncs against serverTimeUtc and ignores skewed device clocks", () => {
    // Device clock is skewed 5 days in the past
    const skewedDeviceNow = Date.parse("2026-11-25T08:00:00Z");
    const clock = new ServerClock(() => skewedDeviceNow);

    expect(clock.isSynced()).toBe(false);
    // Server time is 2026-11-30T22:30:00Z → 2026-12-01 01:30 in Asia/Amman (UTC+3)
    clock.sync("2026-11-30T22:30:00Z");

    expect(clock.isSynced()).toBe(true);
    expect(clock.todayAmman()).toBe("2026-12-01");
    expect(clock.nowUtcIso()).toBe("2026-11-30T22:30:00.000Z");
  });

  it("evaluates the 24h Back-Entry Window accurately in Asia/Amman", () => {
    // Device clock is skewed 10 days ahead
    const skewedDeviceNow = Date.parse("2026-12-10T12:00:00Z");
    const clock = new ServerClock(() => skewedDeviceNow);

    // Server time: 2026-11-30T11:00:00Z → 2026-11-30 14:00 Asia/Amman
    clock.sync("2026-11-30T11:00:00Z");

    // Business dates (YYYY-MM-DD)
    expect(clock.isWithinBackEntryWindow("2026-11-30", 24)).toBe(true);
    expect(clock.isWithinBackEntryWindow("2026-11-29", 24)).toBe(true);
    expect(clock.isWithinBackEntryWindow("2026-11-28", 24)).toBe(false);
    expect(clock.isWithinBackEntryWindow("2026-12-01", 24)).toBe(false);

    // Exact UTC ISO timestamps around the 24h boundary
    expect(clock.isWithinBackEntryWindow("2026-11-29T11:00:00Z", 24)).toBe(true);
    expect(clock.isWithinBackEntryWindow("2026-11-29T10:59:59Z", 24)).toBe(false);
  });

  it("throws on invalid serverTimeUtc timestamp", () => {
    const clock = new ServerClock();
    expect(() => clock.sync("not-a-date")).toThrow(/Invalid serverTimeUtc/);
  });
});
