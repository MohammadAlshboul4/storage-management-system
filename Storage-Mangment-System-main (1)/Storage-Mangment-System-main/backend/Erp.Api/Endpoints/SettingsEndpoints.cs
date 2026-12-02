using Erp.Core.Features.Settings;

namespace Erp.Api.Endpoints;

public static class SettingsEndpoints
{
    public static IEndpointRouteBuilder MapSettingsEndpoints(this IEndpointRouteBuilder app)
    {
        app.MapGet("/api/settings/bootstrap", async (GetBootstrapSettingsHandler handler, CancellationToken ct) =>
            Results.Ok(await handler.HandleAsync(ct)))
            .WithName("GetBootstrapSettings")
            .WithTags("Settings")
            .Produces<BootstrapResponse>(StatusCodes.Status200OK);

        return app;
    }
}
