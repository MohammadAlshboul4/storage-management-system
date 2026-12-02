using System.ComponentModel.DataAnnotations;
using Erp.Core.Common;
using Erp.Core.Data;
using Microsoft.EntityFrameworkCore;

namespace Erp.Core.Features.Units;

public sealed record CreateUnitRequest
{
    [Required(ErrorMessage = "اسم الوحدة مطلوب.")]
    [StringLength(100, ErrorMessage = "اسم الوحدة يجب ألا يتجاوز 100 حرف.")]
    public string Name { get; init; } = string.Empty;

    [Required(ErrorMessage = "رمز الوحدة مطلوب.")]
    [StringLength(20, ErrorMessage = "رمز الوحدة يجب ألا يتجاوز 20 حرفاً.")]
    public string Symbol { get; init; } = string.Empty;
}

public sealed class CreateUnitHandler(AppDbContext db, BusinessClock clock)
{
    private const string DuplicateNameCode = "DUPLICATE_NAME";
    private const string DuplicateUnitDetail = "وحدة القياس مسجلة مسبقاً.";

    public async Task<UnitDto> HandleAsync(CreateUnitRequest request, CancellationToken ct = default)
    {
        ArgumentNullException.ThrowIfNull(request);

        var trimmedName = request.Name.Trim();
        var trimmedSymbol = request.Symbol.Trim();
        var normalizedName = ArabicNormalizer.Normalize(trimmedName);

        if (string.IsNullOrEmpty(normalizedName))
        {
            throw new ValidationException(
                new ValidationResult("اسم الوحدة غير صالح.", [nameof(CreateUnitRequest.Name)]),
                null,
                request.Name);
        }

        if (await db.Units.AnyAsync(u => u.NormalizedName == normalizedName, ct))
        {
            throw BusinessRuleException.Conflict(DuplicateNameCode, DuplicateUnitDetail);
        }

        var unit = new Unit
        {
            Name = trimmedName,
            NormalizedName = normalizedName,
            Symbol = trimmedSymbol,
            IsActive = true,
            CreatedAtUtc = clock.UtcNow
        };

        db.Units.Add(unit);

        try
        {
            await db.SaveChangesAsync(ct);
        }
        catch (DbUpdateException)
        {
            db.Entry(unit).State = EntityState.Detached;

            if (await db.Units.AsNoTracking().AnyAsync(u => u.NormalizedName == normalizedName, ct))
            {
                throw BusinessRuleException.Conflict(DuplicateNameCode, DuplicateUnitDetail);
            }

            throw;
        }

        return new UnitDto(unit.Id, unit.Name, unit.Symbol, unit.IsActive);
    }
}
