import createClient, { type Middleware } from "openapi-fetch";
import { ServerClock } from "../clock/server-clock.js";
import type { components, paths } from "../generated/schema.js";
import { type ErpApiError, parseProblemDetails } from "./problem-details.js";

export type SystemSettingsDto = components["schemas"]["SystemSettingsDto"];
export type BootstrapResponse = components["schemas"]["BootstrapResponse"];
export type UnitDto = components["schemas"]["UnitDto"];
export type CreateUnitRequest = components["schemas"]["CreateUnitRequest"];

export interface WriteOptions {
  readonly idempotencyKey?: string;
  readonly clientCreatedAt?: string;
}

export interface ErpSdkConfig {
  readonly baseUrl: string;
  readonly fetch?: typeof globalThis.fetch;
  readonly getAccessToken?: () => Promise<string | null> | string | null;
  readonly onForbidden?: (error: ErpApiError) => Promise<void> | void;
  readonly onUnauthorized?: (error: ErpApiError) => Promise<void> | void;
  readonly generateIdempotencyKey?: () => string;
  readonly nowProvider?: () => number;
}

export interface ErpSdkClient {
  readonly baseUrl: string;
  readonly clock: ServerClock;
  readonly raw: ReturnType<typeof createClient<paths>>;
  readonly settings: {
    bootstrap: () => Promise<BootstrapResponse>;
  };
  readonly units: {
    list: () => Promise<UnitDto[]>;
    create: (
      body: CreateUnitRequest,
      options?: WriteOptions,
    ) => Promise<UnitDto>;
  };
}

const WRITE_METHODS = new Set(["POST", "PUT", "PATCH", "DELETE"]);

function defaultGenerateIdempotencyKey(): string {
  return globalThis.crypto.randomUUID();
}

export function createErpSdk(config: ErpSdkConfig): ErpSdkClient {
  const baseUrl = config.baseUrl.replace(/\/+$/, "");
  const nowProvider = config.nowProvider ?? (() => Date.now());
  const clock = new ServerClock(nowProvider);
  const generateIdempotencyKey =
    config.generateIdempotencyKey ?? defaultGenerateIdempotencyKey;

  const client = createClient<paths>({
    baseUrl,
    ...(config.fetch ? { fetch: config.fetch } : {}),
  });

  const transportMiddleware: Middleware = {
    async onRequest({ request }) {
      const token = await config.getAccessToken?.();
      if (token && !request.headers.has("Authorization")) {
        request.headers.set("Authorization", `Bearer ${token}`);
      }

      if (WRITE_METHODS.has(request.method.toUpperCase())) {
        if (!request.headers.has("Idempotency-Key")) {
          request.headers.set("Idempotency-Key", generateIdempotencyKey());
        }
        if (!request.headers.has("X-Client-Created-At")) {
          request.headers.set(
            "X-Client-Created-At",
            new Date(nowProvider()).toISOString(),
          );
        }
      }

      return request;
    },
  };

  client.use(transportMiddleware);

  async function unwrapResponse<T>(result: {
    data?: T;
    error?: unknown;
    response: Response;
  }): Promise<T> {
    if (!result.response.ok) {
      const apiError = parseProblemDetails(result.response.status, result.error);
      if (apiError.status === 403) {
        await config.onForbidden?.(apiError);
      } else if (apiError.status === 401) {
        await config.onUnauthorized?.(apiError);
      }
      throw apiError;
    }

    if (result.data === undefined) {
      throw parseProblemDetails(result.response.status, null);
    }

    return result.data;
  }

  return {
    baseUrl,
    clock,
    raw: client,
    settings: {
      async bootstrap(): Promise<BootstrapResponse> {
        const res = await client.GET("/api/settings/bootstrap");
        const data = await unwrapResponse(res);
        clock.sync(data.serverTimeUtc);
        return data;
      },
    },
    units: {
      async list(): Promise<UnitDto[]> {
        const res = await client.GET("/api/units");
        return unwrapResponse(res);
      },
      async create(
        body: CreateUnitRequest,
        options?: WriteOptions,
      ): Promise<UnitDto> {
        const headers: Record<string, string> = {};
        if (options?.idempotencyKey) {
          headers["Idempotency-Key"] = options.idempotencyKey;
        }
        if (options?.clientCreatedAt) {
          headers["X-Client-Created-At"] = options.clientCreatedAt;
        }

        const res = await client.POST("/api/units", {
          body,
          headers,
        });
        return unwrapResponse(res);
      },
    },
  };
}
