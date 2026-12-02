using System.Text.Json;
using Erp.Core.Common;
using Erp.Core.Features.Settings;
using Erp.Core.Features.Units;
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

    private static readonly (string Name, string Symbol)[] DefaultUnits =
    [
        ("كيلوغرام", "كغ"),
        ("غرام", "غ"),
        ("قطعة", "قطعة"),
        ("كرتونة", "كرتونة")
    ];

    public async Task SeedAsync(CancellationToken ct = default)
    {
        var hasChanges = false;

        if (!await db.SystemSettings.AnyAsync(s => s.Id == 1, ct))
        {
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

            hasChanges = true;
        }

        var existingUnitNames = await db.Units
            .Select(u => u.NormalizedName)
            .ToListAsync(ct);

        var existingUnitSet = existingUnitNames.ToHashSet(StringComparer.Ordinal);
        var nowUtc = clock.UtcNow;

        foreach (var (name, symbol) in DefaultUnits)
        {
            var normalizedName = ArabicNormalizer.Normalize(name);
            if (!existingUnitSet.Add(normalizedName))
            {
                continue;
            }

            db.Units.Add(new Unit
            {
                Name = name,
                NormalizedName = normalizedName,
                Symbol = symbol,
                IsActive = true,
                CreatedAtUtc = nowUtc
            });

            hasChanges = true;
        }

        if (hasChanges)
        {
            await db.SaveChangesAsync(ct);
        }
    }
}
