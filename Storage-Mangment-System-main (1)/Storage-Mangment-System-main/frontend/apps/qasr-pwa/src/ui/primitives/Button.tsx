import { cva, type VariantProps } from "class-variance-authority";
import { Loader2 } from "lucide-react";
import type { ButtonHTMLAttributes } from "react";
import { cn } from "./cn";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 rounded-lg font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-primary disabled:pointer-events-none disabled:opacity-50 select-none cursor-pointer",
  {
    variants: {
      variant: {
        primary:
          "bg-brand-primary text-white hover:bg-brand-primary-hover active:scale-[0.99]",
        secondary:
          "border border-border-strong bg-surface text-ink hover:bg-surface-subtle active:scale-[0.99]",
        ghost:
          "bg-transparent text-ink-secondary hover:bg-surface-subtle hover:text-ink",
        danger:
          "bg-status-danger text-white hover:bg-status-danger/90 active:scale-[0.99]",
      },
      size: {
        sm: "h-9 px-3 text-sm",
        md: "h-11 px-4 text-[15px]",
        touch: "min-h-[52px] px-5 text-base",
      },
    },
    defaultVariants: {
      variant: "primary",
      size: "touch",
    },
  },
);

interface ButtonProps
  extends ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  readonly isLoading?: boolean;
  readonly loadingLabel?: string;
}

export function Button({
  className,
  variant,
  size,
  isLoading = false,
  loadingLabel,
  disabled,
  children,
  onClick,
  type = "button",
  ...props
}: ButtonProps) {
  const isDisabled = Boolean(disabled || isLoading);

  return (
    <button
      type={type}
      disabled={isDisabled}
      aria-busy={isLoading || undefined}
      onClick={(event) => {
        if (isLoading) {
          event.preventDefault();
          return;
        }
        onClick?.(event);
      }}
      className={cn(buttonVariants({ variant, size }), className)}
      {...props}
    >
      {isLoading ? (
        <>
          <Loader2
            className="h-4 w-4 animate-spin shrink-0"
            strokeWidth={1.5}
            aria-hidden="true"
          />
          <span>{loadingLabel ?? children}</span>
        </>
      ) : (
        children
      )}
    </button>
  );
}
