using Erp.Core.Common;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Erp.Core.Data.Configurations;

public sealed class IdempotencyRecordConfiguration : IEntityTypeConfiguration<IdempotencyRecord>
{
    public void Configure(EntityTypeBuilder<IdempotencyRecord> builder)
    {
        builder.ToTable("IdempotencyRecords");

        builder.HasKey(r => r.Id)
            .IsClustered();

        builder.Property(r => r.Id)
            .UseIdentityColumn();

        builder.Property(r => r.IdempotencyKey)
            .IsRequired();

        builder.HasIndex(r => r.IdempotencyKey)
            .IsUnique()
            .IsClustered(false)
            .HasDatabaseName("UX_IdempotencyRecords_Key");

        builder.Property(r => r.RequestPath)
            .IsRequired()
            .HasMaxLength(200);

        builder.Property(r => r.HttpMethod)
            .IsRequired()
            .HasMaxLength(10);

        builder.Property(r => r.ClientCreatedAtUtc)
            .IsRequired()
            .HasColumnType("datetime2");

        builder.Property(r => r.StatusCode)
            .IsRequired();

        builder.Property(r => r.ResponseBodyJson)
            .HasColumnType("nvarchar(max)");

        builder.Property(r => r.CreatedAtUtc)
            .IsRequired()
            .HasColumnType("datetime2");
    }
}
