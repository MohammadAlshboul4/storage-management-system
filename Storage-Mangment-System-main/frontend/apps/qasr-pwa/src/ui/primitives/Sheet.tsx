import * as RadixDialog from "@radix-ui/react-dialog";
import { X } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "./cn";

interface SheetProps {
  readonly open: boolean;
  readonly onOpenChange: (open: boolean) => void;
  readonly title: string;
  readonly description?: string;
  readonly side?: "start" | "end";
  readonly children: ReactNode;
  readonly className?: string;
}

export function Sheet({
  open,
  onOpenChange,
  title,
  description,
  side = "start",
  children,
  className,
}: SheetProps) {
  return (
    <RadixDialog.Root open={open} onOpenChange={onOpenChange}>
      <RadixDialog.Portal>
        <RadixDialog.Overlay className="fixed inset-0 z-50 bg-ink/40 transition-opacity" />
        <RadixDialog.Content
          dir="rtl"
          className={cn(
            "fixed inset-y-0 z-50 flex w-full max-w-sm flex-col border-border-default bg-surface p-6 text-start shadow-lg focus:outline-none",
            side === "start" ? "start-0 border-e" : "end-0 border-s",
            className,
          )}
        >
          <div className="flex items-start justify-between gap-4 border-b border-border-default pb-4">
            <div className="space-y-1">
              <RadixDialog.Title className="text-lg font-semibold text-ink">
                {title}
              </RadixDialog.Title>
              {description ? (
                <RadixDialog.Description className="text-sm text-muted">
                  {description}
                </RadixDialog.Description>
              ) : null}
            </div>
            <RadixDialog.Close
              aria-label="إغلاق"
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-muted transition-colors hover:bg-surface-subtle hover:text-ink focus-visible:outline-2 focus-visible:outline-brand-primary cursor-pointer"
            >
              <X className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
            </RadixDialog.Close>
          </div>
          <div className="mt-4 flex-1 overflow-y-auto">{children}</div>
        </RadixDialog.Content>
      </RadixDialog.Portal>
    </RadixDialog.Root>
  );
}
