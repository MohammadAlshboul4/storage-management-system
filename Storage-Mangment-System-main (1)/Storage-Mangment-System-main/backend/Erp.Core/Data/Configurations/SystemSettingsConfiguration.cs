using Erp.Core.Features.Settings;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Erp.Core.Data.Configurations;

public sealed class SystemSettingsConfiguration : IEntityTypeConfiguration<SystemSettings>
{
    public void Configure(EntityTypeBuilder<SystemSettings> builder)
    {
        builder.ToTable("SystemSettings", t =>
        {
            t.HasCheckConstraint("CK_SystemSettings_SingleRow", "[Id] = 1");
            t.HasCheckConstraint("CK_SystemSettings_CurrencyDecimals", "[CurrencyDecimals] BETWEEN 0 AND 4");
            t.HasCheckConstraint("CK_SystemSettings_BackEntryWindowHours", "[BackEntryWindowHours] > 0");
            t.HasCheckConstraint(
                "CK_SystemSettings_WasteThresholdPercent",
                "[WasteThresholdPercent] >= 0 AND [WasteThresholdPercent] <= 100");
            t.HasCheckConstraint("CK_SystemSettings_FeatureFlagsJson", "ISJSON([FeatureFlagsJson]) = 1");
        });

        builder.HasKey(s => s.Id);
        builder.Property(s => s.Id).ValueGeneratedNever();

        builder.Property(s => s.CompanyName)
            .IsRequired()
            .HasMaxLength(200);

        builder.Property(s => s.CompanyAddress)
            .HasMaxLength(300);

        builder.Property(s => s.CurrencyCode)
            .IsRequired()
            .HasMaxLength(10)
            .HasDefaultValue("JOD");

        builder.Property(s => s.CurrencyDecimals)
            .IsRequired()
            .HasColumnType("tinyint")
            .HasDefaultValue((byte)3);

        builder.Property(s => s.WorkshopLabel)
            .IsRequired()
            .HasMaxLength(100)
            .HasDefaultValue("مشغل");

        builder.Property(s => s.ShowroomLabel)
            .IsRequired()
            .HasMaxLength(100)
            .HasDefaultValue("معرض");

        builder.Property(s => s.BackEntryWindowHours)
            .IsRequired()
            .HasDefaultValue(24);

        builder.Property(s => s.WasteThresholdPercent)
            .IsRequired()
            .HasPrecision(5, 2)
            .HasDefaultValue(7.00m);

        builder.Property(s => s.FeatureFlagsJson)
            .IsRequired()
            .HasColumnType("nvarchar(max)")
            .HasDefaultValue("{}");

        builder.Property(s => s.LogoUrl)
            .HasMaxLength(500);

        builder.Property(s => s.UpdatedAtUtc)
            .IsRequired()
            .HasColumnType("datetime2");
    }
}
