import { cva, type VariantProps } from "class-variance-authority";
import type { InputHTMLAttributes } from "react";
import { cn } from "./cn";

const inputVariants = cva(
  "w-full rounded-lg border bg-surface px-3.5 text-ink placeholder:text-muted transition-colors focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-brand-primary disabled:cursor-not-allowed disabled:bg-surface-subtle disabled:opacity-70",
  {
    variants: {
      inputSize: {
        md: "h-11 text-[15px]",
        touch: "min-h-[52px] text-base",
      },
      invalid: {
        true: "border-status-danger focus-visible:outline-status-danger",
        false: "border-border-strong hover:border-ink-secondary/40",
      },
    },
    defaultVariants: {
      inputSize: "touch",
      invalid: false,
    },
  },
);

interface InputProps
  extends InputHTMLAttributes<HTMLInputElement>,
    VariantProps<typeof inputVariants> {}

export function Input({
  className,
  inputSize,
  invalid,
  ...props
}: InputProps) {
  return (
    <input
      aria-invalid={invalid || undefined}
      className={cn(inputVariants({ inputSize, invalid }), className)}
      {...props}
    />
  );
}
