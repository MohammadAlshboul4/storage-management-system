import { ChevronLeft } from "lucide-react";
import type { ReactNode } from "react";
import { Badge, type BadgeProps } from "@/ui/primitives/Badge";
import { cn } from "@/ui/primitives/cn";

interface PageShellProps {
  readonly title: string;
  readonly breadcrumb?: readonly string[];
  readonly status?: {
    readonly label: string;
    readonly tone?: BadgeProps["tone"];
  };
  readonly primaryAction?: ReactNode;
  readonly children: ReactNode;
  readonly className?: string;
}

export function PageShell({
  title,
  breadcrumb,
  status,
  primaryAction,
  children,
  className,
}: PageShellProps) {
  return (
    <section
      className={cn(
        "mx-auto flex w-full max-w-[1440px] flex-col gap-6 p-6 text-start",
        className,
      )}
    >
      <header className="flex flex-wrap items-center justify-between gap-4 border-b border-border-default pb-4">
        <div className="space-y-1">
          {breadcrumb && breadcrumb.length > 0 ? (
            <nav
              aria-label="مسار التنقل"
              className="flex flex-wrap items-center gap-1.5 text-[13px] text-muted"
            >
              {breadcrumb.map((crumb, index) => (
                <span key={`${crumb}-${index}`} className="inline-flex items-center gap-1.5">
                  {index > 0 ? (
                    <ChevronLeft
                      className="h-3.5 w-3.5 text-muted"
                      strokeWidth={1.5}
                      aria-hidden="true"
                    />
                  ) : null}
                  <span>{crumb}</span>
                </span>
              ))}
            </nav>
          ) : null}
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-2xl font-semibold text-ink">{title}</h1>
            {status ? <Badge tone={status.tone}>{status.label}</Badge> : null}
          </div>
        </div>
        {primaryAction ? <div className="shrink-0">{primaryAction}</div> : null}
      </header>
      <div className="flex flex-col gap-6">{children}</div>
    </section>
  );
}
