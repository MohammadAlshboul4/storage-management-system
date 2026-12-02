import "@testing-library/jest-dom/vitest";
import { createErpSdk } from "@erp/sdk";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import { http, HttpResponse } from "msw";
import { setupServer } from "msw/node";
import { afterAll, afterEach, beforeAll, describe, expect, it } from "vitest";
import { BootstrapGate } from "@/app/providers";
import { createM1ContractHandlers } from "@/mocks/handlers";
import { ToastProvider } from "@/ui/primitives";
import { UnitsPage } from "./UnitsPage";

const API_BASE = "http://localhost:5000";
const server = setupServer();

beforeAll(() => server.listen());
afterEach(() => {
  cleanup();
  server.resetHandlers();
});
afterAll(() => server.close());

function renderUnitsPage() {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: { retry: false },
      mutations: { retry: false },
    },
  });
  const sdk = createErpSdk({ baseUrl: API_BASE });

  return render(
    <QueryClientProvider client={queryClient}>
      <ToastProvider>
        <BootstrapGate sdk={sdk}>
          <UnitsPage />
        </BootstrapGate>
      </ToastProvider>
    </QueryClientProvider>,
  );
}

describe("UnitsPage vertical slice (Ticket 05)", () => {
  it("lists units and performs instant normalized Arabic search", async () => {
    server.use(...createM1ContractHandlers(API_BASE));
    renderUnitsPage();

    expect(await screen.findByText("كيلوغرام")).toBeInTheDocument();
    expect(screen.getAllByText("قطعة").length).toBeGreaterThan(0);

    // Search with normalized taa marbuta ("قطعه" matches "قطعة")
    const searchInput = screen.getByPlaceholderText(
      "ابحث باسم الوحدة (مثال: اوقيه أو كيلوغرام)...",
    );
    fireEvent.change(searchInput, { target: { value: "قطعه" } });

    expect(screen.getAllByText("قطعة").length).toBeGreaterThan(0);
    expect(screen.queryByText("كيلوغرام")).not.toBeInTheDocument();
  });

  it("validates inputs client-side in Arabic and sends Idempotency-Key + X-Client-Created-At on create", async () => {
    let capturedIdempotencyKey: string | null = null;
    let capturedClientCreatedAt: string | null = null;

    server.use(
      http.post(`${API_BASE}/api/units`, async ({ request }) => {
        capturedIdempotencyKey = request.headers.get("Idempotency-Key");
        capturedClientCreatedAt = request.headers.get("X-Client-Created-At");
        const body = (await request.json()) as { name: string; symbol: string };
        return HttpResponse.json(
          {
            id: 99,
            name: body.name,
            symbol: body.symbol,
            isActive: true,
          },
          { status: 201 },
        );
      }),
      ...createM1ContractHandlers(API_BASE),
    );

    renderUnitsPage();

    await screen.findByText("كيلوغرام");

    fireEvent.click(screen.getByRole("button", { name: "إضافة وحدة" }));
    const dialog = await screen.findByRole("dialog");

    // Empty submit shows Arabic Zod validation errors
    fireEvent.click(within(dialog).getByRole("button", { name: "حفظ الوحدة" }));
    expect(await within(dialog).findByText("اسم الوحدة مطلوب")).toBeInTheDocument();
    expect(within(dialog).getByText("رمز الوحدة مطلوب")).toBeInTheDocument();
    expect(capturedIdempotencyKey).toBeNull();

    // Fill valid inputs and submit
    fireEvent.change(within(dialog).getByLabelText(/اسم الوحدة/), {
      target: { value: "أوقية" },
    });
    fireEvent.change(within(dialog).getByLabelText(/رمز الوحدة/), {
      target: { value: "أوقية" },
    });
    fireEvent.click(within(dialog).getByRole("button", { name: "حفظ الوحدة" }));

    await waitFor(() => {
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    });

    expect(capturedIdempotencyKey).toMatch(
      /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i,
    );
    expect(capturedClientCreatedAt).toMatch(
      /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}/,
    );
    expect(await screen.findByText("تمت إضافة الوحدة")).toBeInTheDocument();
  });

  it("surfaces server 409 DUPLICATE_NAME ProblemDetails cleanly in the dialog", async () => {
    server.use(...createM1ContractHandlers(API_BASE));
    renderUnitsPage();

    await screen.findByText("كيلوغرام");

    fireEvent.click(screen.getByRole("button", { name: "إضافة وحدة" }));
    const dialog = await screen.findByRole("dialog");

    // Submit Arabic-normalized duplicate ("قطعه" matches existing "قطعة")
    fireEvent.change(within(dialog).getByLabelText(/اسم الوحدة/), {
      target: { value: "قطعه" },
    });
    fireEvent.change(within(dialog).getByLabelText(/رمز الوحدة/), {
      target: { value: "ق" },
    });
    fireEvent.click(within(dialog).getByRole("button", { name: "حفظ الوحدة" }));

    expect(await within(dialog).findByText("DUPLICATE_NAME")).toBeInTheDocument();
    expect(screen.getByRole("dialog")).toBeInTheDocument();
  });
});
