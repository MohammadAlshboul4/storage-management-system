import { QueryClient } from "@tanstack/react-query";
import { describe, expect, it, vi } from "vitest";
import { createErpSdk, ErpApiError } from "../index.js";
import {
  createErpMutations,
  createErpQueries,
  createForbiddenPermissionEvictor,
  erpQueryKeys,
} from "./index.js";

describe("@erp/sdk/react", () => {
  it("exposes stable TanStack Query keys and query/mutation factories", () => {
    const sdk = createErpSdk({ baseUrl: "http://localhost:5000" });
    const queryClient = new QueryClient();
    const queries = createErpQueries(sdk);
    const mutations = createErpMutations(sdk, queryClient);

    expect(erpQueryKeys.settings.bootstrap()).toEqual(["settings", "bootstrap"]);
    expect(erpQueryKeys.units.list()).toEqual(["units", "list"]);
    expect(queries.settings.bootstrap().queryKey).toEqual([
      "settings",
      "bootstrap",
    ]);
    expect(queries.units.list().queryKey).toEqual(["units", "list"]);
    expect(typeof mutations.units.create().mutationFn).toBe("function");
  });

  it("evicts cached live RBAC permissions immediately on 403", async () => {
    const queryClient = new QueryClient();
    queryClient.setQueryData(erpQueryKeys.auth.permissions(), [
      "warehouse.purchase.create",
    ]);
    const invalidateSpy = vi.spyOn(queryClient, "invalidateQueries");

    const onForbidden = createForbiddenPermissionEvictor(queryClient);
    await onForbidden(
      new ErpApiError({
        status: 403,
        code: "FORBIDDEN",
        detail: "ليست لديك صلاحية.",
        fieldErrors: {},
        raw: null,
      }),
    );

    expect(
      queryClient.getQueryData(erpQueryKeys.auth.permissions()),
    ).toBeUndefined();
    expect(invalidateSpy).toHaveBeenCalledWith({
      queryKey: erpQueryKeys.auth.all,
    });
  });
});
