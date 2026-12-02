import { expect, test } from "@playwright/test";

test.describe("Units vertical slice on Arabic RTL tablet", () => {
  test("lists, creates, searches with Arabic normalization, and shows duplicate errors without horizontal overflow", async ({
    page,
  }, testInfo) => {
    await page.goto("/");

    // Wait for BootstrapGate -> AppShell -> /settings/units
    await expect(page).toHaveURL(/\/settings\/units$/);
    await expect(page.getByRole("heading", { name: "وحدات القياس" })).toBeVisible();
    await expect(page.getByText("كيلوغرام")).toBeVisible();

    // Verify RTL and zero horizontal overflow
    const layoutMetrics = await page.evaluate(() => ({
      dir: document.documentElement.dir,
      scrollWidth: document.documentElement.scrollWidth,
      clientWidth: document.documentElement.clientWidth,
    }));
    expect(layoutMetrics.dir).toBe("rtl");
    expect(layoutMetrics.scrollWidth).toBeLessThanOrEqual(
      layoutMetrics.clientWidth,
    );

    // Viewport-specific adaptive navigation checks
    if (testInfo.project.name === "tablet-landscape") {
      const sidebar = page.getByRole("complementary", {
        name: "القائمة الجانبية",
      });
      await expect(sidebar).toBeVisible();
      await page.getByRole("button", { name: "طي القائمة الجانبية" }).click();
      await expect(
        page.getByRole("button", { name: "توسيع القائمة الجانبية" }),
      ).toBeVisible();
    } else {
      const bottomNav = page.getByLabel("شريط التنقل السفلي");
      await expect(bottomNav).toBeVisible();
      await page.getByRole("button", { name: "فتح القائمة الكاملة" }).click();
      await expect(page.getByRole("dialog")).toBeVisible();
      await page.getByRole("button", { name: "إغلاق" }).click();
    }

    // Create a new unit ("أوقية")
    await page.getByRole("button", { name: "إضافة وحدة" }).click();
    const dialog = page.getByRole("dialog");
    await expect(dialog).toBeVisible();

    // Verify client-side validation first
    await dialog.getByRole("button", { name: "حفظ الوحدة" }).click();
    await expect(dialog.getByText("اسم الوحدة مطلوب")).toBeVisible();

    await dialog.getByLabel(/اسم الوحدة/).fill("أوقية");
    await dialog.getByLabel(/رمز الوحدة/).fill("أوقية");
    await dialog.getByRole("button", { name: "حفظ الوحدة" }).click();

    await expect(dialog).toBeHidden();
    await expect(page.getByText("تمت إضافة الوحدة")).toBeVisible();

    // Search with normalized Arabic ("اوقيه" matches newly created "أوقية")
    const searchInput = page.getByPlaceholder(
      "ابحث باسم الوحدة (مثال: اوقيه أو كيلوغرام)...",
    );
    await searchInput.fill("اوقيه");
    await expect(page.getByRole("cell", { name: "أوقية" }).first()).toBeVisible();
    await expect(page.getByRole("cell", { name: "كيلوغرام" })).toBeHidden();
    await searchInput.fill("");

    // Duplicate check returns server 409 DUPLICATE_NAME
    await page.getByRole("button", { name: "إضافة وحدة" }).click();
    await expect(dialog).toBeVisible();
    await dialog.getByLabel(/اسم الوحدة/).fill("اوقيه");
    await dialog.getByLabel(/رمز الوحدة/).fill("وق");
    await dialog.getByRole("button", { name: "حفظ الوحدة" }).click();

    await expect(dialog.getByText("DUPLICATE_NAME")).toBeVisible();
    await dialog.getByRole("button", { name: "إلغاء" }).click();
  });
});
