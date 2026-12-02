import { createContext, useContext } from "react";
import type { ErpSdkClient, SystemSettingsDto } from "@erp/sdk";

interface SystemSettingsContextValue {
  readonly settings: SystemSettingsDto;
  readonly serverTimeUtc: string;
  readonly sdk: ErpSdkClient;
}

const SystemSettingsContext =
  createContext<SystemSettingsContextValue | null>(null);

export const SystemSettingsProvider = SystemSettingsContext.Provider;

export function useSystemSettings(): SystemSettingsContextValue {
  const ctx = useContext(SystemSettingsContext);
  if (!ctx) {
    throw new Error("useSystemSettings must be used within a SystemSettingsProvider");
  }
  return ctx;
}

export function useOptionalSystemSettings(): SystemSettingsDto | null {
  const ctx = useContext(SystemSettingsContext);
  return ctx ? ctx.settings : null;
}
