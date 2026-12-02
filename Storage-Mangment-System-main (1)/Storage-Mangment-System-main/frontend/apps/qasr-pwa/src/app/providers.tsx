import { createErpSdk, type ErpSdkClient } from "@erp/sdk";
import {
  createErpQueries,
  createForbiddenPermissionEvictor,
} from "@erp/sdk/react";
import {
  QueryClient,
  QueryClientProvider,
  useQuery,
} from "@tanstack/react-query";
import { useMemo, useState, type ReactNode } from "react";
import { SystemSettingsProvider } from "@/app/SettingsContext";
import { DataView } from "@/ui/patterns/DataView";
import { ToastProvider } from "@/ui/primitives/Toast";

interface BootstrapGateProps {
  readonly sdk: ErpSdkClient;
  readonly children: ReactNode;
}

export function BootstrapGate({ sdk, children }: BootstrapGateProps) {
  const queries = useMemo(() => createErpQueries(sdk), [sdk]);
  const bootstrapQuery = useQuery(queries.settings.bootstrap());

  if (bootstrapQuery.isPending || bootstrapQuery.isError || !bootstrapQuery.data) {
    return (
      <div
        className="flex min-h-screen items-center justify-center bg-canvas p-6 text-ink"
        dir="rtl"
      >
        <div className="w-full max-w-lg">
          <DataView
            query={bootstrapQuery}
            skeleton="cards"
            emptyTitle="لا توجد بيانات إعدادات"
            emptyDescription="تعذر تحميل إعدادات النظام من الخادم."
          >
            {() => null}
          </DataView>
        </div>
      </div>
    );
  }

  return (
    <SystemSettingsProvider
      value={{
        settings: bootstrapQuery.data.settings,
        serverTimeUtc: bootstrapQuery.data.serverTimeUtc,
        sdk,
      }}
    >
      {children}
    </SystemSettingsProvider>
  );
}

interface AppProvidersProps {
  readonly children: ReactNode;
  readonly sdk?: ErpSdkClient;
  readonly queryClient?: QueryClient;
}

export function AppProviders({
  children,
  sdk: externalSdk,
  queryClient: externalQueryClient,
}: AppProvidersProps) {
  const [internalQueryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            retry: false,
            refetchOnWindowFocus: false,
          },
        },
      }),
  );

  const activeQueryClient = externalQueryClient ?? internalQueryClient;

  const [internalSdk] = useState(() =>
    createErpSdk({
      baseUrl: import.meta.env.VITE_API_BASE_URL ?? "http://localhost:5000",
      onForbidden: createForbiddenPermissionEvictor(activeQueryClient),
    }),
  );

  const activeSdk = externalSdk ?? internalSdk;

  return (
    <QueryClientProvider client={activeQueryClient}>
      <ToastProvider>
        <BootstrapGate sdk={activeSdk}>{children}</BootstrapGate>
      </ToastProvider>
    </QueryClientProvider>
  );
}
