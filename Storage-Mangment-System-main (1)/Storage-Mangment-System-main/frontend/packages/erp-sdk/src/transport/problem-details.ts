export interface ProblemDetailsPayload {
  type?: string | null;
  title?: string | null;
  status?: number | null;
  detail?: string | null;
  instance?: string | null;
  code?: string | null;
  extensions?: Record<string, unknown> | null;
  errors?: Record<string, string[]> | null;
}

function fallbackArabicDetail(status: number): string {
  switch (status) {
    case 400:
      return "البيانات المدخلة غير صالحة. يرجى التحقق والمحاولة مرة أخرى.";
    case 401:
      return "انتهت جلستك. يرجى تسجيل الدخول مرة أخرى.";
    case 403:
      return "ليست لديك صلاحية لتنفيذ هذا الإجراء.";
    case 404:
      return "العنصر المطلوب غير موجود.";
    case 409:
      return "تعذر إتمام العملية بسبب تعارض في البيانات.";
    default:
      return "حدث خطأ غير متوقع في الخادم. يرجى المحاولة لاحقاً.";
  }
}

function extractCode(payload: ProblemDetailsPayload | null): string | null {
  if (!payload) {
    return null;
  }
  if (typeof payload.code === "string" && payload.code.trim().length > 0) {
    return payload.code.trim();
  }
  const nestedCode = payload.extensions?.["code"];
  if (typeof nestedCode === "string" && nestedCode.trim().length > 0) {
    return nestedCode.trim();
  }
  return null;
}

function extractFieldErrors(
  payload: ProblemDetailsPayload | null,
): Record<string, string[]> {
  if (!payload?.errors || typeof payload.errors !== "object") {
    return {};
  }
  const normalized: Record<string, string[]> = {};
  for (const [key, value] of Object.entries(payload.errors)) {
    if (Array.isArray(value)) {
      normalized[key] = value.filter((item): item is string => typeof item === "string");
    }
  }
  return normalized;
}

export class ErpApiError extends Error {
  public readonly status: number;
  public readonly code: string | null;
  public readonly detail: string;
  public readonly fieldErrors: Record<string, string[]>;
  public readonly raw: unknown;

  constructor(params: {
    status: number;
    code: string | null;
    detail: string;
    fieldErrors: Record<string, string[]>;
    raw: unknown;
  }) {
    super(params.detail);
    this.name = "ErpApiError";
    this.status = params.status;
    this.code = params.code;
    this.detail = params.detail;
    this.fieldErrors = params.fieldErrors;
    this.raw = params.raw;
  }
}

export function parseProblemDetails(status: number, rawBody: unknown): ErpApiError {
  const payload =
    rawBody !== null && typeof rawBody === "object"
      ? (rawBody as ProblemDetailsPayload)
      : null;

  const detail =
    (typeof payload?.detail === "string" && payload.detail.trim().length > 0
      ? payload.detail.trim()
      : null) ??
    (typeof payload?.title === "string" && payload.title.trim().length > 0
      ? payload.title.trim()
      : null) ??
    fallbackArabicDetail(status);

  return new ErpApiError({
    status,
    code: extractCode(payload),
    detail,
    fieldErrors: extractFieldErrors(payload),
    raw: rawBody,
  });
}
