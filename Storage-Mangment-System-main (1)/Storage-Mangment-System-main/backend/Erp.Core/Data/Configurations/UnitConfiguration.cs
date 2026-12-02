using Erp.Core.Features.Units;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Erp.Core.Data.Configurations;

public sealed class UnitConfiguration : IEntityTypeConfiguration<Unit>
{
    public void Configure(EntityTypeBuilder<Unit> builder)
    {
        builder.ToTable("Units", t =>
        {
            t.HasCheckConstraint("CK_Units_Name_NotEmpty", "LEN(LTRIM(RTRIM([Name]))) > 0");
            t.HasCheckConstraint("CK_Units_Symbol_NotEmpty", "LEN(LTRIM(RTRIM([Symbol]))) > 0");
        });

        builder.HasKey(u => u.Id);

        builder.Property(u => u.Name)
            .IsRequired()
            .HasMaxLength(100);

        builder.Property(u => u.NormalizedName)
            .IsRequired()
            .HasMaxLength(100);

        builder.HasIndex(u => u.NormalizedName)
            .IsUnique()
            .HasDatabaseName("UX_Units_NormalizedName");

        builder.Property(u => u.Symbol)
            .IsRequired()
            .HasMaxLength(20);

        builder.Property(u => u.IsActive)
            .IsRequired()
            .HasDefaultValue(true);

        builder.Property(u => u.CreatedAtUtc)
            .IsRequired()
            .HasColumnType("datetime2");
    }
}
