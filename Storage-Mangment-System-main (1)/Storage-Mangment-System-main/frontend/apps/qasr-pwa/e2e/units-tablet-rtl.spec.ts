import { expect, test } from "@playwright/test";

test.describe("Units vertical slice on Arabic RTL tablet", () => {
  test("lists, creates, searches with Arabic normalization, and shows duplicate errors without horizontal overflow", async ({
    page,
  }, testInfo) => {
    const isLiveApi = process.env["VITE_USE_MOCKS"] === "false";
    const apiBaseUrl =
      process.env["VITE_API_BASE_URL"] ?? "http://localhost:5000";
    const isLandscape = testInfo.project.name === "tablet-landscape";
    const bootstrapResponsePromise = page.waitForResponse(
      (res) =>
        res.request().method() === "GET" &&
        new URL(res.url()).pathname === "/api/settings/bootstrap",
    );

    await page.goto("/");

    // Wait for BootstrapGate -> AppShell -> /settings/units
    const bootstrapResponse = await bootstrapResponsePromise;
    expect(bootstrapResponse.status()).toBe(200);
    const bootstrap = (await bootstrapResponse.json()) as {
      settings: {
        companyName: string;
        currencyDecimals: number;
        workshopLabel: string;
        showroomLabel: string;
      };
    };
    expect(bootstrap.settings.companyName.length).toBeGreaterThan(0);
    expect(bootstrap.settings.currencyDecimals).toBe(3);
    expect(bootstrap.settings.workshopLabel.length).toBeGreaterThan(0);
    expect(bootstrap.settings.showroomLabel.length).toBeGreaterThan(0);

    await expect(page).toHaveURL(/\/settings\/units$/);
    await expect(page.getByText(bootstrap.settings.companyName).first()).toBeVisible();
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
    if (isLandscape) {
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

    const suffix = isLiveApi
      ? ` ${isLandscape ? "عرضي" : "طولي"} ${Date.now().toString().slice(-4)}`
      : "";
    const createdName = `أوقية${suffix}`;
    const normalizedQuery = `اوقيه${suffix}`;
    const fetchLiveUnits = async (): Promise<Array<{ id: number }>> =>
      (await (await page.request.get(`${apiBaseUrl}/api/units`)).json()) as Array<{
        id: number;
      }>;

    // Create a new unit and verify Idempotency-Key + X-Client-Created-At headers
    await page.getByRole("button", { name: "إضافة وحدة" }).click();
    const dialog = page.getByRole("dialog");
    await expect(dialog).toBeVisible();

    // Verify client-side validation first
    await dialog.getByRole("button", { name: "حفظ الوحدة" }).click();
    await expect(dialog.getByText("اسم الوحدة مطلوب")).toBeVisible();

    const createResponsePromise = page.waitForResponse(
      (res) =>
        res.request().method() === "POST" &&
        new URL(res.url()).pathname === "/api/units",
    );

    await dialog.getByLabel(/اسم الوحدة/).fill(createdName);
    await dialog.getByLabel(/رمز الوحدة/).fill("أوقية");
    await dialog.getByRole("button", { name: "حفظ الوحدة" }).click();

    const createResponse = await createResponsePromise;
    const createHeaders = createResponse.request().headers();
    const idempotencyKey = createHeaders["idempotency-key"];
    const clientCreatedAt = createHeaders["x-client-created-at"];
    expect(idempotencyKey).toMatch(
      /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i,
    );
    expect(clientCreatedAt).toMatch(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}/);
    expect(createResponse.status()).toBe(201);
    const createdUnit = (await createResponse.json()) as { id: number };

    await expect(dialog).toBeHidden();
    await expect(page.getByText("تمت إضافة الوحدة")).toBeVisible();

    // Verify persistence across full page reload against live SQL Server
    if (isLiveApi) {
      await page.reload();
      await expect(page).toHaveURL(/\/settings\/units$/);
      await expect(
        page.getByRole("cell", { name: createdName }).first(),
      ).toBeVisible();
    }

    // Search with normalized Arabic ("اوقيه..." matches newly created "أوقية...")
    const searchInput = page.getByPlaceholder(
      "ابحث باسم الوحدة (مثال: اوقيه أو كيلوغرام)...",
    );
    await searchInput.fill(normalizedQuery);
    await expect(
      page.getByRole("cell", { name: createdName }).first(),
    ).toBeVisible();
    await expect(page.getByRole("cell", { name: "كيلوغرام" })).toBeHidden();
    await searchInput.fill("");

    // Duplicate check returns server 409 DUPLICATE_NAME
    await page.getByRole("button", { name: "إضافة وحدة" }).click();
    await expect(dialog).toBeVisible();
    await dialog.getByLabel(/اسم الوحدة/).fill(normalizedQuery);
    await dialog.getByLabel(/رمز الوحدة/).fill("وق");
    await dialog.getByRole("button", { name: "حفظ الوحدة" }).click();

    await expect(dialog.getByText("DUPLICATE_NAME")).toBeVisible();
    await dialog.getByRole("button", { name: "إلغاء" }).click();

    // Verify Idempotency-Key replay and server ProblemDetails.errors against live Erp.Api
    if (isLiveApi && idempotencyKey && clientCreatedAt) {
      const unitsBefore = await fetchLiveUnits();

      const replayResponse = await page.request.post(`${apiBaseUrl}/api/units`, {
        headers: {
          "Content-Type": "application/json",
          "Idempotency-Key": idempotencyKey,
          "X-Client-Created-At": clientCreatedAt,
        },
        data: { name: createdName, symbol: "أوقية" },
      });
      expect(replayResponse.status()).toBe(201);
      const replayedUnit = (await replayResponse.json()) as { id: number };
      expect(replayedUnit.id).toBe(createdUnit.id);

      const unitsAfter = await fetchLiveUnits();
      expect(unitsAfter.length).toBe(unitsBefore.length);

      const invalidResponse = await page.request.post(`${apiBaseUrl}/api/units`, {
        headers: {
          "Content-Type": "application/json",
          "Idempotency-Key": crypto.randomUUID(),
          "X-Client-Created-At": new Date().toISOString(),
        },
        data: { name: "", symbol: "" },
      });
      expect(invalidResponse.status()).toBe(400);
      const validationProblem = (await invalidResponse.json()) as {
        code?: string;
        errors?: Record<string, string[]>;
      };
      expect(validationProblem.code).toBe("VALIDATION_ERROR");
      expect(Object.keys(validationProblem.errors ?? {}).length).toBeGreaterThan(0);
    }
  });
});
