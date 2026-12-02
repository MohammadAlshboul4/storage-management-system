using Erp.Core.Data;
using Microsoft.EntityFrameworkCore;

namespace Erp.Core.Features.Units;

public sealed record UnitDto(
    int Id,
    string Name,
    string Symbol,
    bool IsActive);

public sealed class ListUnitsHandler(AppDbContext db)
{
    public async Task<IReadOnlyList<UnitDto>> HandleAsync(CancellationToken ct = default)
    {
        return await db.Units
            .AsNoTracking()
            .OrderBy(u => u.Id)
            .Select(u => new UnitDto(u.Id, u.Name, u.Symbol, u.IsActive))
            .ToListAsync(ct);
    }
}
