import { describe, expect, it } from "vitest";
import { normalizeArabic } from "./normalize-arabic.js";

describe("normalizeArabic", () => {
  it("folds alef variants, taa marbuta, and alef maksura", () => {
    expect(normalizeArabic("أكياس")).toBe("اكياس");
    expect(normalizeArabic("إبرة")).toBe("ابره");
    expect(normalizeArabic("آلة")).toBe("اله");
    expect(normalizeArabic("كبرى")).toBe("كبري");
  });

  it("strips Arabic diacritics, tatweel, and collapses whitespace", () => {
    expect(normalizeArabic("  كِيلُو   غَرَام  ")).toBe("كيلو غرام");
    expect(normalizeArabic("كـيـلـو")).toBe("كيلو");
  });

  it("matches equivalent Arabic unit names after normalization", () => {
    expect(normalizeArabic("علبة")).toBe(normalizeArabic("علبه"));
    expect(normalizeArabic("  أوقية  ")).toBe(normalizeArabic("اوقيه"));
  });
});
