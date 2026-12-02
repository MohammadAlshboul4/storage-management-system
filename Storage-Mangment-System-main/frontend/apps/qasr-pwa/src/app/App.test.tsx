import "@testing-library/jest-dom/vitest";
import { cleanup, render, screen } from "@testing-library/react";
import { setupServer } from "msw/node";
import { afterAll, afterEach, beforeAll, describe, expect, it } from "vitest";
import { createM1ContractHandlers } from "@/mocks/handlers";
import { App } from "./App";

const server = setupServer(...createM1ContractHandlers("http://localhost:5000"));

beforeAll(() => server.listen());
afterEach(() => {
  cleanup();
  server.resetHandlers();
});
afterAll(() => server.close());

describe("qasr-pwa boot shell", () => {
  it("boots app cleanly through BootstrapGate into AppShell with Arabic branding", async () => {
    render(<App />);

    // Waits for bootstrap and displays company name from settings
    expect(
      await screen.findByText("مخابز وحلويات القصر الشرقي"),
    ).toBeInTheDocument();

    // Renders the main content area with units route placeholder
    expect(screen.getByRole("main")).toBeInTheDocument();
    expect(screen.getByText("وحدات القياس")).toBeInTheDocument();
  });
});
