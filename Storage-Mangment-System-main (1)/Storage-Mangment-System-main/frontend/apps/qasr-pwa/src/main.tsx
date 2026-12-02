import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./brand/tokens.css";
import { App } from "./app/App";

async function bootstrapApp() {
  if (import.meta.env.DEV && import.meta.env["VITE_USE_MOCKS"] === "true") {
    const { startMockWorker } = await import("./mocks/browser");
    await startMockWorker(
      (import.meta.env["VITE_API_BASE_URL"] as string | undefined) ??
        "http://localhost:5000",
    );
  }

  const rootEl = document.getElementById("root");
  if (!rootEl) {
    throw new Error("Root element #root not found");
  }

  createRoot(rootEl).render(
    <StrictMode>
      <App />
    </StrictMode>,
  );
}

void bootstrapApp();
