using System.Net;
using System.Text.Json;

namespace Erp.Tests;

public sealed class SmokeTests(ErpWebApplicationFactory factory)
    : IClassFixture<ErpWebApplicationFactory>
{
    [Fact]
    public async Task HealthEndpoint_ReturnsOk()
    {
        using var client = factory.CreateClient();

        var response = await client.GetAsync("/health");

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
    }

    [Fact]
    public async Task OpenApiDocument_ReturnsValidOpenApiJson()
    {
        using var client = factory.CreateClient();

        var response = await client.GetAsync("/openapi/v1.json");

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        var content = await response.Content.ReadAsStringAsync();
        using var doc = JsonDocument.Parse(content);
        Assert.True(doc.RootElement.TryGetProperty("openapi", out _));
    }
}
