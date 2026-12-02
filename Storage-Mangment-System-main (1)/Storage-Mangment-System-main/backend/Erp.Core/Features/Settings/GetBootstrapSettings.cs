using System.Text.Json;
using Erp.Core.Common;
using Erp.Core.Data;
using Microsoft.EntityFrameworkCore;

namespace Erp.Core.Features.Settings;

public sealed record SystemSettingsDto(
    string CompanyName,
    string CurrencyCode,
    int CurrencyDecimals,
    string WorkshopLabel,
    string ShowroomLabel,
    int BackEntryWindowHours,
    decimal WasteThresholdPercent,
    IReadOnlyDictionary<string, bool> FeatureFlags,
    string? LogoUrl);

public sealed record BootstrapResponse(
    SystemSettingsDto Settings,
    DateTime ServerTimeUtc);

public sealed class GetBootstrapSettingsHandler(AppDbContext db, BusinessClock clock)
{
    public async Task<BootstrapResponse> HandleAsync(CancellationToken ct = default)
    {
        var settings = await db.SystemSettings
            .AsNoTracking()
            .SingleAsync(s => s.Id == 1, ct);

        var featureFlags = JsonSerializer.Deserialize<Dictionary<string, bool>>(settings.FeatureFlagsJson)
            ?? [];

        var dto = new SystemSettingsDto(
            settings.CompanyName,
            settings.CurrencyCode,
            settings.CurrencyDecimals,
            settings.WorkshopLabel,
            settings.ShowroomLabel,
            settings.BackEntryWindowHours,
            settings.WasteThresholdPercent,
            featureFlags,
            settings.LogoUrl);

        return new BootstrapResponse(dto, clock.UtcNow);
    }
}
