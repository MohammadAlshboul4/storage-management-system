using System.Net;
using System.Net.Http.Json;
using System.Text.Json;
using Erp.Core.Data;
using Erp.Core.Data.Seed;
using Erp.Core.Features.Settings;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;

namespace Erp.Tests;

public sealed class BootstrapEndpointTests(ErpWebApplicationFactory factory)
    : IClassFixture<ErpWebApplicationFactory>
{
    [Fact]
    public async Task GetBootstrap_ReturnsOkWithSeededCustomerAgnosticSettingsAndUtcTime()
    {
        using var client = factory.CreateClient();

        var response = await client.GetAsync("/api/settings/bootstrap");

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);

        var payload = await response.Content.ReadFromJsonAsync<BootstrapResponse>();
        Assert.NotNull(payload);
        Assert.Equal(DateTimeKind.Utc, payload.ServerTimeUtc.Kind);

        var settings = payload.Settings;
        Assert.False(string.IsNullOrWhiteSpace(settings.CompanyName));
        Assert.Equal("JOD", settings.CurrencyCode);
        Assert.Equal(3, settings.CurrencyDecimals);
        Assert.Equal("مشغل", settings.WorkshopLabel);
        Assert.Equal("معرض", settings.ShowroomLabel);
        Assert.Equal(24, settings.BackEntryWindowHours);
        Assert.Equal(7.00m, settings.WasteThresholdPercent);
        Assert.True(settings.FeatureFlags["trayCustody"]);
        Assert.False(settings.FeatureFlags["aiAgent"]);
        Assert.False(settings.FeatureFlags["offline"]);
        Assert.Null(settings.LogoUrl);
    }

    [Fact]
    public async Task DefaultDataSeeder_IsIdempotentAcrossMultipleRuns()
    {
        using var _ = factory.CreateClient();
        using var scope = factory.Services.CreateScope();
        var seeder = scope.ServiceProvider.GetRequiredService<DefaultDataSeeder>();
        var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();

        await seeder.SeedAsync();
        await seeder.SeedAsync();

        var count = await db.SystemSettings.CountAsync();
        Assert.Equal(1, count);
    }

    [Fact]
    public async Task OpenApiDocument_MatchesBootstrapContractWithStrictNumericTypes()
    {
        using var client = factory.CreateClient();

        var json = await client.GetStringAsync("/openapi/v1.json");
        using var doc = JsonDocument.Parse(json);

        var getBootstrap = doc.RootElement
            .GetProperty("paths")
            .GetProperty("/api/settings/bootstrap")
            .GetProperty("get");
        Assert.Equal("GetBootstrapSettings", getBootstrap.GetProperty("operationId").GetString());

        var schemas = doc.RootElement.GetProperty("components").GetProperty("schemas");
        Assert.True(schemas.TryGetProperty("BootstrapResponse", out _));
        Assert.True(schemas.TryGetProperty("SystemSettingsDto", out var settingsSchema));

        var properties = settingsSchema.GetProperty("properties");
        Assert.Equal(9, properties.EnumerateObject().Count());
        Assert.False(properties.TryGetProperty("companyAddress", out _));

        AssertStrictScalarType(properties.GetProperty("currencyDecimals"), "integer");
        AssertStrictScalarType(properties.GetProperty("backEntryWindowHours"), "integer");
        AssertStrictScalarType(properties.GetProperty("wasteThresholdPercent"), "number");
    }

    private static void AssertStrictScalarType(JsonElement propertySchema, string expectedType)
    {
        var typeElement = propertySchema.GetProperty("type");
        Assert.Equal(JsonValueKind.String, typeElement.ValueKind);
        Assert.Equal(expectedType, typeElement.GetString());
    }
}
