using Erp.Api.Security;
using Erp.Core.Features.Units;

namespace Erp.Api.Endpoints;

public static class UnitEndpoints
{
    public static IEndpointRouteBuilder MapUnitEndpoints(this IEndpointRouteBuilder app)
    {
        var group = app.MapGroup("/api/units").WithTags("Units");

        group.MapGet("/", async (ListUnitsHandler handler, CancellationToken ct) =>
            Results.Ok(await handler.HandleAsync(ct)))
            .WithName("ListUnits")
            .Produces<IReadOnlyList<UnitDto>>(StatusCodes.Status200OK);

        group.MapPost("/", async (CreateUnitRequest request, CreateUnitHandler handler, CancellationToken ct) =>
        {
            var created = await handler.HandleAsync(request, ct);
            return Results.Created($"/api/units/{created.Id}", created);
        })
            .RequireIdempotency()
            .WithName("CreateUnit")
            .Produces<UnitDto>(StatusCodes.Status201Created)
            .ProducesProblem(StatusCodes.Status400BadRequest)
            .ProducesProblem(StatusCodes.Status409Conflict);

        return app;
    }
}
