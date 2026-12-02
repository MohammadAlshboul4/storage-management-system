import type { ReactNode } from "react";
import { cn } from "@/ui/primitives/cn";

interface FormFieldProps {
  readonly htmlFor: string;
  readonly label: string;
  readonly required?: boolean;
  readonly helperText?: string;
  readonly error?: string;
  readonly children: ReactNode;
  readonly className?: string;
}

export function FormField({
  htmlFor,
  label,
  required = false,
  helperText,
  error,
  children,
  className,
}: FormFieldProps) {
  return (
    <div className={cn("flex flex-col gap-1.5 text-start", className)}>
      <label
        htmlFor={htmlFor}
        className="text-sm font-medium text-ink"
      >
        <span>{label}</span>
        {required ? (
          <span className="ms-1 text-status-danger" aria-hidden="true">
            *
          </span>
        ) : null}
      </label>
      {children}
      {error ? (
        <p role="alert" className="text-[13px] font-medium text-status-danger">
          {error}
        </p>
      ) : helperText ? (
        <p className="text-[13px] text-muted">{helperText}</p>
      ) : null}
    </div>
  );
}
