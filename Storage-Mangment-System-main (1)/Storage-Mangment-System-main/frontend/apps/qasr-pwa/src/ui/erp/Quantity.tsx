import Decimal from "decimal.js-light";
import { cn } from "@/ui/primitives/cn";

interface QuantityProps {
  readonly value: number | string | null | undefined;
  readonly unitSymbol?: string;
  readonly decimals?: number;
  readonly showSign?: boolean;
  readonly className?: string;
}

export function Quantity({
  value,
  unitSymbol,
  decimals = 3,
  showSign = false,
  className,
}: QuantityProps) {
  if (value === null || value === undefined || value === "") {
    return <span className={cn("font-numeric text-muted", className)}>—</span>;
  }

  const dec = new Decimal(value);
  const isNegative = dec.isNegative() && !dec.isZero();
  const isPositive = dec.isPositive() && !dec.isZero();
  const fixed = dec.abs().toDecimalPlaces(decimals, Decimal.ROUND_HALF_UP).toFixed(decimals);
  // Strip trailing unnecessary zeros after decimal point for cleaner weight/qty display
  const trimmed = fixed.includes(".") ? fixed.replace(/\.?0+$/, "") : fixed;
  const [intPart = "0", fracPart] = trimmed.split(".");
  const groupedInt = intPart.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  const unsigned = fracPart ? `${groupedInt}.${fracPart}` : groupedInt;

  const isSigned = isNegative || (showSign && isPositive);
  const formatted = isNegative
    ? `-${unsigned}`
    : showSign && isPositive
      ? `+${unsigned}`
      : unsigned;

  return (
    <span className={cn("inline-flex items-baseline gap-1 font-numeric", className)}>
      {isSigned ? <bdi dir="ltr">{formatted}</bdi> : <span>{formatted}</span>}
      {unitSymbol ? (
        <span className="font-sans text-[13px] text-muted">{unitSymbol}</span>
      ) : null}
    </span>
  );
}
