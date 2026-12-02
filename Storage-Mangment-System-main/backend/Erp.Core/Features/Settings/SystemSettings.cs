namespace Erp.Core.Features.Settings;

public sealed class SystemSettings
{
    public int Id { get; init; } = 1;

    public string CompanyName { get; set; } = string.Empty;

    public string? CompanyAddress { get; set; }

    public string CurrencyCode { get; set; } = "JOD";

    public byte CurrencyDecimals { get; set; } = 3;

    public string WorkshopLabel { get; set; } = "مشغل";

    public string ShowroomLabel { get; set; } = "معرض";

    public int BackEntryWindowHours { get; set; } = 24;

    public decimal WasteThresholdPercent { get; set; } = 7.00m;

    public string FeatureFlagsJson { get; set; } = "{}";

    public string? LogoUrl { get; set; }

    public DateTime UpdatedAtUtc { get; set; }
}
