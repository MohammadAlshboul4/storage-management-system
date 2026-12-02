using System.Text.Json;
using Erp.Core.Common;
using Erp.Core.Features.Settings;
using Microsoft.EntityFrameworkCore;

namespace Erp.Core.Data.Seed;

public sealed class DefaultDataSeeder(AppDbContext db, BusinessClock clock)
{
    private static readonly IReadOnlyDictionary<string, bool> DefaultFeatureFlags = new Dictionary<string, bool>
    {
        ["trayCustody"] = true,
        ["aiAgent"] = false,
        ["offline"] = false
    };

    public async Task SeedAsync(CancellationToken ct = default)
    {
        if (await db.SystemSettings.AnyAsync(s => s.Id == 1, ct))
        {
            return;
        }

        db.SystemSettings.Add(new SystemSettings
        {
            Id = 1,
            CompanyName = "نظام إدارة المخزون والإنتاج",
            CompanyAddress = null,
            CurrencyCode = "JOD",
            CurrencyDecimals = 3,
            WorkshopLabel = "مشغل",
            ShowroomLabel = "معرض",
            BackEntryWindowHours = 24,
            WasteThresholdPercent = 7.00m,
            FeatureFlagsJson = JsonSerializer.Serialize(DefaultFeatureFlags),
            LogoUrl = null,
            UpdatedAtUtc = clock.UtcNow
        });

        await db.SaveChangesAsync(ct);
    }
}
