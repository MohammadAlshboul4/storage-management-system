import { X } from "lucide-react";
import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { cn } from "./cn";

type ToastTone = "neutral" | "success" | "warning" | "danger";

interface ToastItem {
  readonly id: string;
  readonly title: string;
  readonly description?: string;
  readonly tone: ToastTone;
}

interface ToastContextValue {
  readonly push: (toast: Omit<ToastItem, "id">) => void;
  readonly dismiss: (id: string) => void;
}

const ToastContext = createContext<ToastContextValue | null>(null);

const TONE_STYLES: Record<ToastTone, string> = {
  neutral: "border-border-strong bg-surface text-ink",
  success: "border-status-success/30 bg-status-success-bg text-status-success",
  warning: "border-status-warning/30 bg-status-warning-bg text-status-warning",
  danger: "border-status-danger/30 bg-status-danger-bg text-status-danger",
};

export function ToastProvider({ children }: { readonly children: ReactNode }) {
  const [items, setItems] = useState<ToastItem[]>([]);

  const dismiss = useCallback((id: string) => {
    setItems((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const push = useCallback(
    (toast: Omit<ToastItem, "id">) => {
      const id =
        typeof globalThis.crypto?.randomUUID === "function"
          ? globalThis.crypto.randomUUID()
          : `${Date.now()}-${Math.random()}`;
      setItems((prev) => [...prev, { ...toast, id }]);
      globalThis.setTimeout(() => {
        dismiss(id);
      }, 4500);
    },
    [dismiss],
  );

  const value = useMemo(() => ({ push, dismiss }), [push, dismiss]);

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div
        dir="rtl"
        aria-live="polite"
        className="pointer-events-none fixed bottom-6 start-6 z-50 flex w-full max-w-sm flex-col gap-2"
      >
        {items.map((item) => (
          <div
            key={item.id}
            role="status"
            className={cn(
              "pointer-events-auto flex items-start justify-between gap-3 rounded-xl border px-4 py-3 text-start shadow-md",
              TONE_STYLES[item.tone],
            )}
          >
            <div className="space-y-0.5">
              <p className="text-sm font-medium">{item.title}</p>
              {item.description ? (
                <p className="text-[13px] opacity-90">{item.description}</p>
              ) : null}
            </div>
            <button
              type="button"
              aria-label="إغلاق الإشعار"
              onClick={() => dismiss(item.id)}
              className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-md opacity-75 transition-opacity hover:opacity-100 cursor-pointer"
            >
              <X className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useToast(): ToastContextValue {
  const ctx = useContext(ToastContext);
  if (!ctx) {
    throw new Error("useToast must be used within a ToastProvider");
  }
  return ctx;
}
