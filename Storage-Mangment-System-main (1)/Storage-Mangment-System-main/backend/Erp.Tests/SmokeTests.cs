using System.Net;
using System.Text.Json;
using Microsoft.Extensions.Configuration;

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

    [Fact]
    public async Task CorsPolicy_AllowsMultipleCommaSeparatedOrigins_AndRejectsUnknownOrigin()
    {
        using var multiOriginFactory = factory.WithWebHostBuilder(builder =>
            builder.ConfigureAppConfiguration((_, config) =>
                config.AddInMemoryCollection(new Dictionary<string, string?>
                {
                    ["FrontendUrl"] = "http://localhost:5173, http://127.0.0.1:4173"
                })));

        using var client = multiOriginFactory.CreateClient();

        using var allowedRequest = new HttpRequestMessage(HttpMethod.Get, "/health");
        allowedRequest.Headers.Add("Origin", "http://127.0.0.1:4173");
        using var allowedResponse = await client.SendAsync(allowedRequest);

        Assert.Equal(HttpStatusCode.OK, allowedResponse.StatusCode);
        Assert.True(allowedResponse.Headers.TryGetValues("Access-Control-Allow-Origin", out var allowedOrigins));
        Assert.Equal("http://127.0.0.1:4173", Assert.Single(allowedOrigins));

        using var blockedRequest = new HttpRequestMessage(HttpMethod.Get, "/health");
        blockedRequest.Headers.Add("Origin", "http://evil.example");
        using var blockedResponse = await client.SendAsync(blockedRequest);

        Assert.Equal(HttpStatusCode.OK, blockedResponse.StatusCode);
        Assert.False(blockedResponse.Headers.Contains("Access-Control-Allow-Origin"));
    }
}
