import {
  mutationOptions,
  queryOptions,
  type QueryClient,
} from "@tanstack/react-query";
import type {
  CreateUnitRequest,
  ErpApiError,
  ErpSdkClient,
  WriteOptions,
} from "../index.js";

export const erpQueryKeys = {
  auth: {
    all: ["auth"] as const,
    permissions: () => ["auth", "permissions"] as const,
  },
  settings: {
    all: ["settings"] as const,
    bootstrap: () => ["settings", "bootstrap"] as const,
  },
  units: {
    all: ["units"] as const,
    list: () => ["units", "list"] as const,
  },
} as const;

export function createErpQueries(sdk: ErpSdkClient) {
  return {
    settings: {
      bootstrap: () =>
        queryOptions({
          queryKey: erpQueryKeys.settings.bootstrap(),
          queryFn: () => sdk.settings.bootstrap(),
          staleTime: 5 * 60 * 1000,
        }),
    },
    units: {
      list: () =>
        queryOptions({
          queryKey: erpQueryKeys.units.list(),
          queryFn: () => sdk.units.list(),
        }),
    },
  };
}

export interface CreateUnitVariables {
  readonly input: CreateUnitRequest;
  readonly options?: WriteOptions;
}

export function createErpMutations(
  sdk: ErpSdkClient,
  queryClient: QueryClient,
) {
  return {
    units: {
      create: () =>
        mutationOptions({
          mutationFn: (variables: CreateUnitVariables) =>
            sdk.units.create(variables.input, variables.options),
          onSuccess: async () => {
            await queryClient.invalidateQueries({
              queryKey: erpQueryKeys.units.all,
            });
          },
        }),
    },
  };
}

/**
 * Returns an `onForbidden` callback for `createErpSdk` that immediately evicts
 * cached live RBAC permissions whenever the server returns HTTP 403.
 */
export function createForbiddenPermissionEvictor(
  queryClient: QueryClient,
): (error: ErpApiError) => Promise<void> {
  return async () => {
    queryClient.removeQueries({
      queryKey: erpQueryKeys.auth.permissions(),
    });
    await queryClient.invalidateQueries({
      queryKey: erpQueryKeys.auth.all,
    });
  };
}
