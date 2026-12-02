const AMMAN_TIMEZONE = "Asia/Amman";
const MS_PER_HOUR = 3_600_000;
const MS_PER_DAY = 86_400_000;

const ammanDateFormatter = new Intl.DateTimeFormat("en-CA", {
  timeZone: AMMAN_TIMEZONE,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

function formatAmmanDate(utcMs: number): string {
  const parts = ammanDateFormatter.formatToParts(new Date(utcMs));
  const year = parts.find((part) => part.type === "year")?.value ?? "0000";
  const month = parts.find((part) => part.type === "month")?.value ?? "01";
  const day = parts.find((part) => part.type === "day")?.value ?? "01";
  return `${year}-${month}-${day}`;
}

function parseYmdToUtcDayMs(ymd: string): number {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(ymd.trim());
  if (!match) {
    return Number.NaN;
  }
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  return Date.UTC(year, month - 1, day);
}

/**
 * Authoritative server-synced clock computing business dates and
 * the 24h Back-Entry Window in Asia/Amman regardless of device clock skew.
 */
export class ServerClock {
  private offsetMs = 0;
  private synced = false;
  private readonly nowProvider: () => number;

  constructor(nowProvider: () => number = () => Date.now()) {
    this.nowProvider = nowProvider;
  }

  public sync(serverTimeUtc: string): void {
    const serverMs = Date.parse(serverTimeUtc);
    if (Number.isNaN(serverMs)) {
      throw new Error(`Invalid serverTimeUtc timestamp: ${serverTimeUtc}`);
    }
    this.offsetMs = serverMs - this.nowProvider();
    this.synced = true;
  }

  public isSynced(): boolean {
    return this.synced;
  }

  public getOffsetMs(): number {
    return this.offsetMs;
  }

  public nowUtcMs(): number {
    return this.nowProvider() + this.offsetMs;
  }

  public nowUtcIso(): string {
    return new Date(this.nowUtcMs()).toISOString();
  }

  public todayAmman(): string {
    return formatAmmanDate(this.nowUtcMs());
  }

  /**
   * Evaluates whether a business date (`YYYY-MM-DD`) or UTC ISO timestamp
   * falls within the allowed Back-Entry Window (default: 24 hours) using
   * synced server time in `Asia/Amman`.
   */
  public isWithinBackEntryWindow(
    businessDateOrIso: string,
    windowHours = 24,
  ): boolean {
    if (windowHours <= 0) {
      return false;
    }

    const trimmed = businessDateOrIso.trim();
    if (/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) {
      const targetDayMs = parseYmdToUtcDayMs(trimmed);
      const todayDayMs = parseYmdToUtcDayMs(this.todayAmman());
      if (Number.isNaN(targetDayMs) || Number.isNaN(todayDayMs)) {
        return false;
      }
      if (targetDayMs > todayDayMs) {
        return false;
      }
      const allowedPastDays = Math.floor(windowHours / 24);
      const diffDays = Math.round((todayDayMs - targetDayMs) / MS_PER_DAY);
      return diffDays <= allowedPastDays;
    }

    const entryMs = Date.parse(trimmed);
    if (Number.isNaN(entryMs)) {
      return false;
    }

    const diffMs = this.nowUtcMs() - entryMs;
    return diffMs >= 0 && diffMs <= windowHours * MS_PER_HOUR;
  }
}
