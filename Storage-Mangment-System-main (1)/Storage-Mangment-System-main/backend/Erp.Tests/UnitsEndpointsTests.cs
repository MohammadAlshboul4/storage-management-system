using System.Net;
using System.Net.Http.Json;
using System.Text.Json;
using Erp.Api.Security;
using Erp.Core.Data;
using Erp.Core.Data.Seed;
using Erp.Core.Features.Units;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;

namespace Erp.Tests;

public sealed class UnitsEndpointsTests
{
    private const string ProblemJsonMediaType = "application/problem+json";

    [Fact]
    public async Task GetUnits_ReturnsSeededFourBaseArabicUnitsAndSeederIsIdempotent()
    {
        await using var factory = new ErpWebApplicationFactory();
        using var client = factory.CreateClient();

        var response = await client.GetAsync("/api/units");

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);

        var units = await response.Content.ReadFromJsonAsync<List<UnitDto>>();
        Assert.NotNull(units);
        Assert.Equal(4, units.Count);

        Assert.Collection(
            units,
            u =>
            {
                Assert.True(u.Id > 0);
                Assert.Equal("كيلوغرام", u.Name);
                Assert.Equal("كغ", u.Symbol);
                Assert.True(u.IsActive);
            },
            u =>
            {
                Assert.Equal("غرام", u.Name);
                Assert.Equal("غ", u.Symbol);
                Assert.True(u.IsActive);
            },
            u =>
            {
                Assert.Equal("قطعة", u.Name);
                Assert.Equal("قطعة", u.Symbol);
                Assert.True(u.IsActive);
            },
            u =>
            {
                Assert.Equal("كرتونة", u.Name);
                Assert.Equal("كرتونة", u.Symbol);
                Assert.True(u.IsActive);
            });

        // Re-running seeder must not duplicate seeded units.
        using var scope = factory.Services.CreateScope();
        var seeder = scope.ServiceProvider.GetRequiredService<DefaultDataSeeder>();
        var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();
        await seeder.SeedAsync();
        await seeder.SeedAsync();

        Assert.Equal(4, await db.Units.CountAsync());
    }

    [Fact]
    public async Task PostUnits_CreatesUnitPersistsNormalizedNameAndRejectsArabicNormalizedDuplicates()
    {
        await using var factory = new ErpWebApplicationFactory();
        using var client = factory.CreateClient();

        var createResponse = await SendPostUnitAsync(
            client,
            new { name = "  علبة  ", symbol = "  علبة  " },
            Guid.NewGuid());

        Assert.Equal(HttpStatusCode.Created, createResponse.StatusCode);

        var created = await createResponse.Content.ReadFromJsonAsync<UnitDto>();
        Assert.NotNull(created);
        Assert.True(created.Id > 0);
        Assert.Equal("علبة", created.Name);
        Assert.Equal("علبة", created.Symbol);
        Assert.True(created.IsActive);
        Assert.Equal($"/api/units/{created.Id}", createResponse.Headers.Location?.OriginalString);

        using (var scope = factory.Services.CreateScope())
        {
            var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();
            var saved = await db.Units.AsNoTracking().SingleAsync(u => u.Id == created.Id);
            Assert.Equal("علبه", saved.NormalizedName);
        }

        // Duplicate using Arabic taa marbuta/haa + diacritics + extra whitespace must return 409 DUPLICATE_NAME.
        var duplicateResponse = await SendPostUnitAsync(
            client,
            new { name = "  عُلْبَه  ", symbol = "ع" },
            Guid.NewGuid());

        Assert.Equal(HttpStatusCode.Conflict, duplicateResponse.StatusCode);
        Assert.Equal(ProblemJsonMediaType, duplicateResponse.Content.Headers.ContentType?.MediaType);

        using var duplicateDoc = await ParseJsonAsync(duplicateResponse);
        Assert.Equal(409, duplicateDoc.RootElement.GetProperty("status").GetInt32());
        Assert.Equal("DUPLICATE_NAME", duplicateDoc.RootElement.GetProperty("code").GetString());
        Assert.False(string.IsNullOrWhiteSpace(duplicateDoc.RootElement.GetProperty("detail").GetString()));

        // Duplicate against a seeded unit ("كرتونة" vs "كَرْتُونَه") must also return 409 DUPLICATE_NAME.
        var seededDuplicateResponse = await SendPostUnitAsync(
            client,
            new { name = "كَرْتُونَه", symbol = "ك" },
            Guid.NewGuid());

        Assert.Equal(HttpStatusCode.Conflict, seededDuplicateResponse.StatusCode);
        using var seededDuplicateDoc = await ParseJsonAsync(seededDuplicateResponse);
        Assert.Equal("DUPLICATE_NAME", seededDuplicateDoc.RootElement.GetProperty("code").GetString());
    }

    [Fact]
    public async Task PostUnits_InvalidInput_Returns400ValidationErrorWithErrors()
    {
        await using var factory = new ErpWebApplicationFactory();
        using var client = factory.CreateClient();

        // Missing/empty fields handled by .NET 10 AddValidation()
        var emptyResponse = await SendPostUnitAsync(
            client,
            new { name = "   ", symbol = "" },
            Guid.NewGuid());

        Assert.Equal(HttpStatusCode.BadRequest, emptyResponse.StatusCode);
        Assert.Equal(ProblemJsonMediaType, emptyResponse.Content.Headers.ContentType?.MediaType);

        using var emptyDoc = await ParseJsonAsync(emptyResponse);
        Assert.Equal(400, emptyDoc.RootElement.GetProperty("status").GetInt32());
        Assert.Equal("VALIDATION_ERROR", emptyDoc.RootElement.GetProperty("code").GetString());
        Assert.True(emptyDoc.RootElement.TryGetProperty("errors", out var errors));
        Assert.True(errors.EnumerateObject().Any());

        // Diacritics-only name rejected by handler with 400 VALIDATION_ERROR + errors
        var diacriticsResponse = await SendPostUnitAsync(
            client,
            new { name = "ـًٌ", symbol = "غ" },
            Guid.NewGuid());

        Assert.Equal(HttpStatusCode.BadRequest, diacriticsResponse.StatusCode);
        Assert.Equal(ProblemJsonMediaType, diacriticsResponse.Content.Headers.ContentType?.MediaType);

        using var diacriticsDoc = await ParseJsonAsync(diacriticsResponse);
        Assert.Equal("VALIDATION_ERROR", diacriticsDoc.RootElement.GetProperty("code").GetString());
        Assert.True(diacriticsDoc.RootElement.GetProperty("errors").TryGetProperty("Name", out _));
    }

    [Fact]
    public async Task PostUnits_ReplayingSameIdempotencyKey_ReturnsOriginal201WithoutCreatingSecondRow()
    {
        await using var factory = new ErpWebApplicationFactory();
        using var client = factory.CreateClient();

        var key = Guid.NewGuid();
        var firstResponse = await SendPostUnitAsync(
            client,
            new { name = "صندوق", symbol = "ص" },
            key);

        Assert.Equal(HttpStatusCode.Created, firstResponse.StatusCode);
        var firstUnit = await firstResponse.Content.ReadFromJsonAsync<UnitDto>();
        Assert.NotNull(firstUnit);

        var replayResponse = await SendPostUnitAsync(
            client,
            new { name = "صندوق", symbol = "ص" },
            key);

        Assert.Equal(HttpStatusCode.Created, replayResponse.StatusCode);
        var replayedUnit = await replayResponse.Content.ReadFromJsonAsync<UnitDto>();
        Assert.NotNull(replayedUnit);
        Assert.Equal(firstUnit, replayedUnit);

        using var scope = factory.Services.CreateScope();
        var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();
        var matchingCount = await db.Units.CountAsync(u => u.NormalizedName == "صندوق");
        Assert.Equal(1, matchingCount);
    }

    [Fact]
    public async Task OpenApiDocument_MatchesUnitsContractWithStrictTypes()
    {
        await using var factory = new ErpWebApplicationFactory();
        using var client = factory.CreateClient();

        var json = await client.GetStringAsync("/openapi/v1.json");
        using var doc = JsonDocument.Parse(json);

        var unitsPath = doc.RootElement.GetProperty("paths").GetProperty("/api/units");

        var listOp = unitsPath.GetProperty("get");
        Assert.Equal("ListUnits", listOp.GetProperty("operationId").GetString());

        var createOp = unitsPath.GetProperty("post");
        Assert.Equal("CreateUnit", createOp.GetProperty("operationId").GetString());
        var createResponses = createOp.GetProperty("responses");
        Assert.True(createResponses.TryGetProperty("201", out _));
        Assert.True(createResponses.TryGetProperty("400", out _));
        Assert.True(createResponses.TryGetProperty("409", out _));

        var schemas = doc.RootElement.GetProperty("components").GetProperty("schemas");
        Assert.True(schemas.TryGetProperty("CreateUnitRequest", out _));
        Assert.True(schemas.TryGetProperty("UnitDto", out var unitSchema));

        var props = unitSchema.GetProperty("properties");
        Assert.Equal("integer", props.GetProperty("id").GetProperty("type").GetString());
        Assert.Equal("string", props.GetProperty("name").GetProperty("type").GetString());
        Assert.Equal("string", props.GetProperty("symbol").GetProperty("type").GetString());
        Assert.Equal("boolean", props.GetProperty("isActive").GetProperty("type").GetString());
    }

    private static async Task<HttpResponseMessage> SendPostUnitAsync(
        HttpClient client,
        object body,
        Guid idempotencyKey)
    {
        using var request = new HttpRequestMessage(HttpMethod.Post, "/api/units")
        {
            Content = JsonContent.Create(body)
        };
        request.Headers.Add(IdempotencyFilter.IdempotencyKeyHeader, idempotencyKey.ToString());
        request.Headers.Add(IdempotencyFilter.ClientCreatedAtHeader, "2026-12-02T09:00:00Z");

        return await client.SendAsync(request);
    }

    private static async Task<JsonDocument> ParseJsonAsync(HttpResponseMessage response)
    {
        var content = await response.Content.ReadAsStringAsync();
        return JsonDocument.Parse(content);
    }
}
