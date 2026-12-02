import Decimal from "decimal.js-light";
import { useOptionalSystemSettings } from "@/app/SettingsContext";
import { cn } from "@/ui/primitives/cn";

interface MoneyProps {
  readonly amount: number | string | null | undefined;
  readonly currencyCode?: string;
  readonly decimals?: number;
  readonly showSign?: boolean;
  readonly className?: string;
}

function formatDecimalAmount(
  value: number | string,
  decimals: number,
  showSign: boolean,
): { formatted: string; isSigned: boolean } {
  const dec = new Decimal(value);
  const isNegative = dec.isNegative() && !dec.isZero();
  const isPositive = dec.isPositive() && !dec.isZero();
  const rounded = dec.abs().toDecimalPlaces(decimals, Decimal.ROUND_HALF_UP);
  const parts = rounded.toFixed(decimals).split(".");
  const intPart = parts[0] ?? "0";
  const fracPart = parts[1];
  const groupedInt = intPart.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  const unsigned = fracPart !== undefined ? `${groupedInt}.${fracPart}` : groupedInt;

  if (isNegative) {
    return { formatted: `-${unsigned}`, isSigned: true };
  }
  if (showSign && isPositive) {
    return { formatted: `+${unsigned}`, isSigned: true };
  }
  return { formatted: unsigned, isSigned: false };
}

/**
 * Price-mask-safe currency display component.
 * Renders `null` / `undefined` server-masked values safely as `—`,
 * uses `decimal.js-light` for exact rounding, Western digits with `tabular-nums`,
 * and wraps signed figures in `<bdi dir="ltr">` for RTL safety.
 * Inherits default currencyCode and decimals from SystemSettings when omitted.
 */
export function Money({
  amount,
  currencyCode,
  decimals,
  showSign = false,
  className,
}: MoneyProps) {
  const settings = useOptionalSystemSettings();

  if (amount === null || amount === undefined || amount === "") {
    return (
      <span
        aria-label="قيمة محجوبة"
        className={cn("font-numeric text-muted", className)}
      >
        —
      </span>
    );
  }

  const effectiveCurrencyCode = currencyCode ?? settings?.currencyCode ?? "JOD";
  const effectiveDecimals = decimals ?? settings?.currencyDecimals ?? 3;

  const { formatted, isSigned } = formatDecimalAmount(
    amount,
    effectiveDecimals,
    showSign,
  );
  const currencyDisplay =
    effectiveCurrencyCode === "JOD" ? "د.أ" : effectiveCurrencyCode;

  return (
    <span className={cn("inline-flex items-baseline gap-1 font-numeric", className)}>
      {isSigned ? <bdi dir="ltr">{formatted}</bdi> : <span>{formatted}</span>}
      <span className="font-sans text-[13px] text-muted">{currencyDisplay}</span>
    </span>
  );
}
