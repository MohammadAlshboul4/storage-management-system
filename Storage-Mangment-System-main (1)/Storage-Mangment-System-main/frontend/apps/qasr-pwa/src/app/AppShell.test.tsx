import "@testing-library/jest-dom/vitest";
import type { ErpSdkClient, SystemSettingsDto } from "@erp/sdk";
import { ServerClock } from "@erp/sdk";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { afterEach, describe, expect, it, vi } from "vitest";
import { AppShell } from "@/app/AppShell";
import {
  filterNavByPermissions,
  getNavSections,
} from "@/app/navigation";
import { BootstrapGate } from "@/app/providers";
import { SystemSettingsProvider } from "@/app/SettingsContext";
import { Money } from "@/ui/erp/Money";

afterEach(cleanup);

const mockSettings: SystemSettingsDto = {
  companyName: "مخابز القصر الفاخر",
  currencyCode: "JOD",
  currencyDecimals: 2,
  workshopLabel: "المطبخ المركزي",
  showroomLabel: "فرع المبيعات",
  backEntryWindowHours: 24,
  wasteThresholdPercent: 7,
  featureFlags: {
    trayCustody: false,
  },
  logoUrl: null,
};

function createMockSdk(overrides?: Partial<ErpSdkClient>): ErpSdkClient {
  const clock = new ServerClock(() => Date.parse("2026-11-30T10:00:00Z"));
  clock.sync("2026-11-30T10:00:00Z");

  return {
    baseUrl: "http://localhost:5000",
    clock,
    raw: {} as unknown as ErpSdkClient["raw"],
    settings: {
      bootstrap: vi.fn().mockResolvedValue({
        settings: mockSettings,
        serverTimeUtc: "2026-11-30T10:00:00Z",
      }),
    },
    units: {
      list: vi.fn().mockResolvedValue([]),
      create: vi.fn(),
    },
    ...overrides,
  };
}

describe("Adaptive Tablet AppShell & Bootstrap (Ticket 04)", () => {
  it("dynamically applies SystemSettings to navigation labels and feature flags", () => {
    const sections = getNavSections(mockSettings);

    const workshopSection = sections.find((s) => s.id === "workshops");
    expect(workshopSection?.title).toBe("المطبخ المركزي");

    const showroomSection = sections.find((s) => s.id === "showrooms");
    expect(showroomSection?.title).toBe("فرع المبيعات");

    // Tray custody feature flag is false, so tray item is excluded
    const trayItem = showroomSection?.items.find((item) => item.id === "showroom-trays");
    expect(trayItem).toBeUndefined();
  });

  it("filters navigation sections and items using Live RBAC permission seam", () => {
    const sections = getNavSections(mockSettings);

    // Super user or default gets all 6 sections
    const allAllowed = filterNavByPermissions(sections, ["*"]);
    expect(allAllowed).toHaveLength(6);

    // Assistant 1 (warehouse only)
    const warehouseOnly = filterNavByPermissions(sections, [
      "warehouse.view",
      "warehouse.purchases",
      "warehouse.items",
    ]);
    expect(warehouseOnly).toHaveLength(1);
    expect(warehouseOnly[0]?.id).toBe("warehouse");
    expect(warehouseOnly[0]?.items).toHaveLength(2);
    expect(warehouseOnly[0]?.items.map((i) => i.id)).toEqual([
      "warehouse-items",
      "warehouse-purchases",
    ]);
  });

  it("renders AppShell with dynamic branding, Amman date, and inherited Money rounding", () => {
    const sdk = createMockSdk();

    render(
      <MemoryRouter initialEntries={["/settings/units"]}>
        <SystemSettingsProvider
          value={{
            settings: mockSettings,
            serverTimeUtc: "2026-11-30T10:00:00Z",
            sdk,
          }}
        >
          <AppShell>
            <div>
              <span data-testid="child-content">محتوى تجريبي</span>
              {/* Money should inherit currencyDecimals: 2 from mockSettings */}
              <Money amount={12.3456} />
            </div>
          </AppShell>
        </SystemSettingsProvider>
      </MemoryRouter>,
    );

    // Top header branding
    expect(screen.getByText("مخابز القصر الفاخر")).toBeInTheDocument();

    // Amman date in header
    expect(screen.getByText("2026-11-30")).toBeInTheDocument();
    expect(screen.getByText("(عمان)")).toBeInTheDocument();

    // Child content
    expect(screen.getByTestId("child-content")).toBeInTheDocument();

    // Inherited Money decimal precision (2 decimals instead of default 3)
    expect(screen.getByText("12.35")).toBeInTheDocument();
    expect(screen.getByText("د.أ")).toBeInTheDocument();
  });

  it("toggles desktop sidebar collapse and opens mobile full menu sheet", () => {
    const sdk = createMockSdk();

    render(
      <MemoryRouter initialEntries={["/settings/units"]}>
        <SystemSettingsProvider
          value={{
            settings: mockSettings,
            serverTimeUtc: "2026-11-30T10:00:00Z",
            sdk,
          }}
        >
          <AppShell>
            <div>المحتوى</div>
          </AppShell>
        </SystemSettingsProvider>
      </MemoryRouter>,
    );

    // Desktop collapse toggle button
    const collapseBtn = screen.getByRole("button", {
      name: "طي القائمة الجانبية",
    });
    expect(collapseBtn).toBeInTheDocument();

    fireEvent.click(collapseBtn);
    expect(
      screen.getByRole("button", { name: "توسيع القائمة الجانبية" }),
    ).toBeInTheDocument();

    // Mobile Sheet trigger
    const menuBtn = screen.getByRole("button", {
      name: "فتح القائمة الكاملة",
    });
    expect(menuBtn).toBeInTheDocument();

    fireEvent.click(menuBtn);
    expect(screen.getByText("القائمة الكاملة")).toBeInTheDocument();
  });

  it("handles bootstrap failure cleanly with retry button in BootstrapGate", async () => {
    const queryClient = new QueryClient({
      defaultOptions: {
        queries: { retry: false },
      },
    });

    const failedSdk = createMockSdk({
      settings: {
        bootstrap: vi.fn().mockRejectedValue(new Error("Network connection error")),
      },
    });

    render(
      <QueryClientProvider client={queryClient}>
        <BootstrapGate sdk={failedSdk}>
          <div data-testid="app-ready">التطبيق جاهز</div>
        </BootstrapGate>
      </QueryClientProvider>,
    );

    // Displays Arabic error alert from DataView
    expect(
      await screen.findByText("تعذر تحميل البيانات"),
    ).toBeInTheDocument();
    expect(screen.getByText("Network connection error")).toBeInTheDocument();

    const retryBtn = screen.getByRole("button", { name: "إعادة المحاولة" });
    expect(retryBtn).toBeInTheDocument();

    // App content is blocked until bootstrap succeeds
    expect(screen.queryByTestId("app-ready")).not.toBeInTheDocument();
  });
});
