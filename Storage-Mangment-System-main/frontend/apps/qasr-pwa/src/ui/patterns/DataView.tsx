import { AlertCircle, Inbox, RefreshCw } from "lucide-react";
import type { ReactNode } from "react";
import { Button } from "@/ui/primitives/Button";
import { Skeleton } from "@/ui/primitives/Skeleton";

export type DataViewSkeletonMode = "table" | "form" | "cards";

interface DataViewQueryLike<TData> {
  readonly data: TData | undefined;
  readonly isPending: boolean;
  readonly isError: boolean;
  readonly error?: unknown;
  readonly refetch?: () => unknown;
}

interface DataViewProps<TData> {
  readonly query: DataViewQueryLike<TData>;
  readonly skeleton: DataViewSkeletonMode;
  readonly emptyTitle?: string;
  readonly emptyDescription?: string;
  readonly emptyAction?: ReactNode;
  readonly isEmpty?: (data: TData) => boolean;
  readonly children: (data: TData) => ReactNode;
}

function UnifiedSkeleton({ mode }: { readonly mode: DataViewSkeletonMode }) {
  if (mode === "form") {
    return (
      <div
        role="status"
        aria-label="جاري تحميل النموذج"
        className="space-y-4 rounded-xl border border-border-default bg-surface p-6"
      >
        <Skeleton className="h-5 w-40" />
        <Skeleton className="h-[52px] w-full" />
        <Skeleton className="h-5 w-32" />
        <Skeleton className="h-[52px] w-full" />
        <div className="flex justify-end pt-2">
          <Skeleton className="h-[52px] w-36" />
        </div>
      </div>
    );
  }

  if (mode === "cards") {
    return (
      <div
        role="status"
        aria-label="جاري تحميل البطاقات"
        className="grid grid-cols-1 gap-4 md:grid-cols-3"
      >
        {[0, 1, 2].map((index) => (
          <div
            key={index}
            className="space-y-3 rounded-xl border border-border-default bg-surface p-5"
          >
            <Skeleton className="h-4 w-24" />
            <Skeleton className="h-8 w-36" />
            <Skeleton className="h-4 w-28" />
          </div>
        ))}
      </div>
    );
  }

  return (
    <div
      role="status"
      aria-label="جاري تحميل الجدول"
      className="space-y-3 rounded-xl border border-border-default bg-surface p-5"
    >
      <Skeleton className="h-11 w-72" />
      <div className="space-y-2 pt-2">
        {[0, 1, 2, 3].map((row) => (
          <Skeleton key={row} className="h-12 w-full" />
        ))}
      </div>
    </div>
  );
}

function getErrorDetail(error: unknown): string {
  if (error instanceof Error && error.message.trim().length > 0) {
    return error.message;
  }
  return "تعذر تحميل البيانات. تحقق من الاتصال وأعد المحاولة.";
}

export function DataView<TData>({
  query,
  skeleton,
  emptyTitle = "لا توجد بيانات مسجلة",
  emptyDescription,
  emptyAction,
  isEmpty,
  children,
}: DataViewProps<TData>) {
  if (query.isPending) {
    return <UnifiedSkeleton mode={skeleton} />;
  }

  if (query.isError) {
    return (
      <div
        role="alert"
        className="flex flex-col items-center justify-center gap-3 rounded-xl border border-status-danger/25 bg-status-danger-bg px-6 py-10 text-center"
      >
        <AlertCircle
          className="h-6 w-6 text-status-danger"
          strokeWidth={1.5}
          aria-hidden="true"
        />
        <p className="text-base font-medium text-status-danger">
          تعذر تحميل البيانات
        </p>
        <p className="max-w-md text-sm text-ink-secondary">
          {getErrorDetail(query.error)}
        </p>
        {query.refetch ? (
          <Button
            variant="secondary"
            size="md"
            onClick={() => {
              void query.refetch?.();
            }}
          >
            <RefreshCw className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
            <span>إعادة المحاولة</span>
          </Button>
        ) : null}
      </div>
    );
  }

  const data = query.data;
  const empty =
    data === undefined ||
    (isEmpty
      ? isEmpty(data)
      : Array.isArray(data)
        ? data.length === 0
        : false);

  if (empty) {
    return (
      <div className="flex flex-col items-center justify-center gap-3 rounded-xl border border-border-default bg-surface px-6 py-12 text-center">
        <Inbox
          className="h-6 w-6 text-muted"
          strokeWidth={1.5}
          aria-hidden="true"
        />
        <p className="text-base font-medium text-ink">{emptyTitle}</p>
        {emptyDescription ? (
          <p className="max-w-md text-sm text-muted">{emptyDescription}</p>
        ) : null}
        {emptyAction ? <div className="pt-2">{emptyAction}</div> : null}
      </div>
    );
  }

  return <>{children(data)}</>;
}
