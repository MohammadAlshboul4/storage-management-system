using System.ComponentModel.DataAnnotations;
using System.Net;
using System.Net.Http.Json;
using System.Text;
using System.Text.Json;
using Erp.Api.Errors;
using Erp.Api.Security;
using Erp.Core.Common;
using Erp.Core.Data;
using Microsoft.AspNetCore.Builder;
using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc.Testing;
using Microsoft.AspNetCore.Routing;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Logging;

namespace Erp.Tests;

public sealed class ProblemDetailsAndIdempotencyTests(ErpWebApplicationFactory baseFactory)
    : IClassFixture<ErpWebApplicationFactory>
{
    private const string ProblemJsonMediaType = "application/problem+json";

    [Fact]
    public async Task BusinessRuleException_400And409_ReturnArabicProblemDetailsWithTopLevelCode()
    {
        using var testApp = CreateTestHost();
        using var client = testApp.Factory.CreateClient();

        var badRequestRes = await client.GetAsync("/__test/errors/business-400");
        Assert.Equal(HttpStatusCode.BadRequest, badRequestRes.StatusCode);
        Assert.Equal(ProblemJsonMediaType, badRequestRes.Content.Headers.ContentType?.MediaType);

        using var badRequestDoc = await ParseJsonAsync(badRequestRes);
        Assert.Equal(400, badRequestDoc.RootElement.GetProperty("status").GetInt32());
        Assert.Equal("تاريخ الإدخال يتجاوز المهلة المسموحة.", badRequestDoc.RootElement.GetProperty("detail").GetString());
        Assert.Equal("BACK_ENTRY_EXPIRED", badRequestDoc.RootElement.GetProperty("code").GetString());
        Assert.False(badRequestDoc.RootElement.TryGetProperty("exception", out _));

        var conflictRes = await client.GetAsync("/__test/errors/business-409");
        Assert.Equal(HttpStatusCode.Conflict, conflictRes.StatusCode);
        Assert.Equal(ProblemJsonMediaType, conflictRes.Content.Headers.ContentType?.MediaType);

        using var conflictDoc = await ParseJsonAsync(conflictRes);
        Assert.Equal(409, conflictDoc.RootElement.GetProperty("status").GetInt32());
        Assert.Equal("وحدة القياس مسجلة مسبقاً.", conflictDoc.RootElement.GetProperty("detail").GetString());
        Assert.Equal("DUPLICATE_NAME", conflictDoc.RootElement.GetProperty("code").GetString());
    }

    [Fact]
    public async Task ValidationFailure_ViaValidationProblemAndValidationException_Returns400WithValidationErrorCodeAndErrors()
    {
        using var testApp = CreateTestHost();
        using var client = testApp.Factory.CreateClient();

        // 1. HttpValidationProblemDetails path (used by .NET 10 AddValidation() & TypedResults.ValidationProblem)
        var typedValidationRes = await client.GetAsync("/__test/errors/typed-validation");
        Assert.Equal(HttpStatusCode.BadRequest, typedValidationRes.StatusCode);
        Assert.Equal(ProblemJsonMediaType, typedValidationRes.Content.Headers.ContentType?.MediaType);

        using var typedDoc = await ParseJsonAsync(typedValidationRes);
        Assert.Equal("VALIDATION_ERROR", typedDoc.RootElement.GetProperty("code").GetString());
        Assert.Equal("يرجى تصحيح الحقول المطلوبة.", typedDoc.RootElement.GetProperty("detail").GetString());
        Assert.Equal("خطأ في التحقق من البيانات", typedDoc.RootElement.GetProperty("title").GetString());
        Assert.Equal(
            "اسم الوحدة مطلوب.",
            typedDoc.RootElement.GetProperty("errors").GetProperty("name")[0].GetString());

        // 2. System.ComponentModel.DataAnnotations.ValidationException via GlobalExceptionHandler
        var exceptionValidationRes = await client.GetAsync("/__test/errors/validation-exception");
        Assert.Equal(HttpStatusCode.BadRequest, exceptionValidationRes.StatusCode);
        Assert.Equal(ProblemJsonMediaType, exceptionValidationRes.Content.Headers.ContentType?.MediaType);

        using var exDoc = await ParseJsonAsync(exceptionValidationRes);
        Assert.Equal("VALIDATION_ERROR", exDoc.RootElement.GetProperty("code").GetString());
        Assert.Equal("يرجى تصحيح الحقول المطلوبة.", exDoc.RootElement.GetProperty("detail").GetString());
        Assert.Equal(
            "رمز الوحدة مطلوب.",
            exDoc.RootElement.GetProperty("errors").GetProperty("symbol")[0].GetString());
    }

    [Fact]
    public async Task BodyValidation_MissingRequiredField_Returns400ValidationErrorWithErrorsViaDotNet10AddValidation()
    {
        using var testApp = CreateTestHost();
        using var client = testApp.Factory.CreateClient();

        using var req = new HttpRequestMessage(HttpMethod.Post, "/__test/errors/body-validation")
        {
            Content = new StringContent("{\"name\":\"\"}", Encoding.UTF8, "application/json")
        };

        var res = await client.SendAsync(req);

        Assert.Equal(HttpStatusCode.BadRequest, res.StatusCode);
        Assert.Equal(ProblemJsonMediaType, res.Content.Headers.ContentType?.MediaType);

        using var doc = await ParseJsonAsync(res);
        Assert.Equal(400, doc.RootElement.GetProperty("status").GetInt32());
        Assert.Equal("VALIDATION_ERROR", doc.RootElement.GetProperty("code").GetString());
        Assert.Equal("يرجى تصحيح الحقول المطلوبة.", doc.RootElement.GetProperty("detail").GetString());
        Assert.Equal("خطأ في التحقق من البيانات", doc.RootElement.GetProperty("title").GetString());

        var errors = doc.RootElement.GetProperty("errors");
        var nameError = errors.EnumerateObject()
            .Single(p => string.Equals(p.Name, "name", StringComparison.OrdinalIgnoreCase));
        Assert.NotEmpty(nameError.Value.EnumerateArray());
    }

    [Fact]
    public async Task MalformedJsonBody_Returns400ValidationErrorWithoutLeakingInternalDetails()
    {
        using var testApp = CreateTestHost();
        using var client = testApp.Factory.CreateClient();

        using var req = new HttpRequestMessage(HttpMethod.Post, "/__test/errors/body-validation")
        {
            Content = new StringContent("{ invalid json", Encoding.UTF8, "application/json")
        };

        var res = await client.SendAsync(req);

        Assert.Equal(HttpStatusCode.BadRequest, res.StatusCode);
        Assert.Equal(ProblemJsonMediaType, res.Content.Headers.ContentType?.MediaType);

        var rawBody = await res.Content.ReadAsStringAsync();
        using var doc = JsonDocument.Parse(rawBody);
        Assert.Equal(400, doc.RootElement.GetProperty("status").GetInt32());
        Assert.Equal("VALIDATION_ERROR", doc.RootElement.GetProperty("code").GetString());
        Assert.Equal("البيانات المرسلة غير صالحة. يرجى التحقق من صيغة الطلب.", doc.RootElement.GetProperty("detail").GetString());
        Assert.True(doc.RootElement.TryGetProperty("errors", out var errorsElement));
        Assert.True(errorsElement.EnumerateObject().Any());
        Assert.DoesNotContain("JsonReader", rawBody, StringComparison.OrdinalIgnoreCase);
    }

    [Fact]
    public async Task BadHttpRequestException_Non400Status_PreservesOriginalStatusCodeWithoutValidationError()
    {
        using var testApp = CreateTestHost();
        using var client = testApp.Factory.CreateClient();

        var res = await client.GetAsync("/__test/errors/bad-request-415");

        Assert.Equal(HttpStatusCode.UnsupportedMediaType, res.StatusCode);
        Assert.Equal(ProblemJsonMediaType, res.Content.Headers.ContentType?.MediaType);

        var rawBody = await res.Content.ReadAsStringAsync();
        using var doc = JsonDocument.Parse(rawBody);
        Assert.Equal(415, doc.RootElement.GetProperty("status").GetInt32());
        Assert.Equal("تعذر معالجة الطلب بصيغته الحالية.", doc.RootElement.GetProperty("detail").GetString());
        Assert.False(doc.RootElement.TryGetProperty("code", out _));
        Assert.DoesNotContain("Unsupported media type", rawBody, StringComparison.OrdinalIgnoreCase);
    }

    [Fact]
    public async Task UnexpectedException_Returns500SafeArabicMessageAndLogsException()
    {
        using var testApp = CreateTestHost();
        using var client = testApp.Factory.CreateClient();

        var res = await client.GetAsync("/__test/errors/unhandled");

        Assert.Equal(HttpStatusCode.InternalServerError, res.StatusCode);
        Assert.Equal(ProblemJsonMediaType, res.Content.Headers.ContentType?.MediaType);

        var rawBody = await res.Content.ReadAsStringAsync();
        using var doc = JsonDocument.Parse(rawBody);
        Assert.Equal(500, doc.RootElement.GetProperty("status").GetInt32());
        Assert.False(doc.RootElement.TryGetProperty("code", out _));
        Assert.Equal("حدث خطأ غير متوقع في الخادم. يرجى المحاولة لاحقاً.", doc.RootElement.GetProperty("detail").GetString());
        Assert.DoesNotContain("SECRET_DB_CONNECTION_FAILURE", rawBody, StringComparison.Ordinal);
        Assert.DoesNotContain("InvalidOperationException", rawBody, StringComparison.Ordinal);
        Assert.DoesNotContain("stackTrace", rawBody, StringComparison.OrdinalIgnoreCase);

        var loggedError = Assert.Single(
            testApp.Logs.Entries,
            e => e.Level == LogLevel.Error && e.Exception is InvalidOperationException);
        Assert.Equal("SECRET_DB_CONNECTION_FAILURE", loggedError.Exception!.Message);
    }

    [Theory]
    [InlineData(null)]
    [InlineData("")]
    [InlineData("not-a-guid")]
    [InlineData("00000000-0000-0000-0000-000000000000")]
    public async Task WriteEndpoint_MissingOrInvalidIdempotencyKey_Returns400AndSkipsHandler(string? keyHeader)
    {
        using var testApp = CreateTestHost();
        using var client = testApp.Factory.CreateClient();

        using var req = new HttpRequestMessage(HttpMethod.Post, "/__test/idempotency/items")
        {
            Content = JsonContent.Create(new TestWritePayload("Item A"))
        };
        if (keyHeader is not null)
        {
            req.Headers.TryAddWithoutValidation(IdempotencyFilter.IdempotencyKeyHeader, keyHeader);
        }

        req.Headers.TryAddWithoutValidation(IdempotencyFilter.ClientCreatedAtHeader, "2026-12-02T07:30:00Z");

        var res = await client.SendAsync(req);

        Assert.Equal(HttpStatusCode.BadRequest, res.StatusCode);
        Assert.Equal(ProblemJsonMediaType, res.Content.Headers.ContentType?.MediaType);

        using var doc = await ParseJsonAsync(res);
        Assert.Equal("INVALID_IDEMPOTENCY_KEY", doc.RootElement.GetProperty("code").GetString());
        Assert.Equal(
            "ترويسة Idempotency-Key مفقودة أو غير صالحة.",
            doc.RootElement.GetProperty("detail").GetString());
        Assert.Equal(0, testApp.State.ItemsHandlerExecutions);
    }

    [Theory]
    [InlineData(null)]
    [InlineData("")]
    [InlineData("not-a-timestamp")]
    [InlineData("2026-12-02")]
    [InlineData("2026-12-02T07:30:00")]
    [InlineData("2026-12-02T10:30:00+03:00")]
    public async Task WriteEndpoint_MissingOrInvalidClientTimestamp_Returns400AndSkipsHandler(string? timestampHeader)
    {
        using var testApp = CreateTestHost();
        using var client = testApp.Factory.CreateClient();

        using var req = new HttpRequestMessage(HttpMethod.Post, "/__test/idempotency/items")
        {
            Content = JsonContent.Create(new TestWritePayload("Item A"))
        };
        req.Headers.TryAddWithoutValidation(IdempotencyFilter.IdempotencyKeyHeader, Guid.NewGuid().ToString());
        if (timestampHeader is not null)
        {
            req.Headers.TryAddWithoutValidation(IdempotencyFilter.ClientCreatedAtHeader, timestampHeader);
        }

        var res = await client.SendAsync(req);

        Assert.Equal(HttpStatusCode.BadRequest, res.StatusCode);
        Assert.Equal(ProblemJsonMediaType, res.Content.Headers.ContentType?.MediaType);

        using var doc = await ParseJsonAsync(res);
        Assert.Equal("INVALID_CLIENT_TIMESTAMP", doc.RootElement.GetProperty("code").GetString());
        Assert.Equal(
            "ترويسة X-Client-Created-At مفقودة أو غير صالحة.",
            doc.RootElement.GetProperty("detail").GetString());
        Assert.Equal(0, testApp.State.ItemsHandlerExecutions);
    }

    [Fact]
    public async Task WriteEndpoint_SupportsUuidV4AndUuidV7_AndReplaysDuplicateWithoutReExecutingHandler()
    {
        using var testApp = CreateTestHost();
        using var client = testApp.Factory.CreateClient();

        var keyV4 = Guid.NewGuid();
        var clientCreatedAt = "2026-12-02T07:30:00.123Z";

        var firstResponse = await SendWriteAsync(
            client,
            HttpMethod.Post,
            "/__test/idempotency/items",
            keyV4.ToString(),
            clientCreatedAt,
            new TestWritePayload("كيلوغرام"));

        Assert.Equal(HttpStatusCode.Created, firstResponse.StatusCode);
        var firstPayload = await firstResponse.Content.ReadFromJsonAsync<TestWriteResponse>();
        Assert.NotNull(firstPayload);
        Assert.Equal(1, firstPayload.ExecutionNumber);
        Assert.Equal("كيلوغرام", firstPayload.Name);

        // Replay exact same Idempotency-Key on the same route and method
        var replayResponse = await SendWriteAsync(
            client,
            HttpMethod.Post,
            "/__test/idempotency/items",
            keyV4.ToString(),
            clientCreatedAt,
            new TestWritePayload("اسم مختلف لن يُنفذ"));

        Assert.Equal(HttpStatusCode.Created, replayResponse.StatusCode);
        var replayPayload = await replayResponse.Content.ReadFromJsonAsync<TestWriteResponse>();
        Assert.NotNull(replayPayload);
        Assert.Equal(firstPayload, replayPayload);
        Assert.Equal(1, testApp.State.ItemsHandlerExecutions);

        // Also accept UUID v7
        var keyV7 = Guid.CreateVersion7();
        var v7Response = await SendWriteAsync(
            client,
            HttpMethod.Post,
            "/__test/idempotency/items",
            keyV7.ToString(),
            "2026-12-02T07:35:00+00:00",
            new TestWritePayload("غرام"));

        Assert.Equal(HttpStatusCode.Created, v7Response.StatusCode);
        Assert.Equal(2, testApp.State.ItemsHandlerExecutions);

        using var scope = testApp.Factory.Services.CreateScope();
        var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();
        var stored = await db.IdempotencyRecords
            .AsNoTracking()
            .SingleAsync(r => r.IdempotencyKey == keyV4);

        Assert.Equal("/__test/idempotency/items", stored.RequestPath);
        Assert.Equal("POST", stored.HttpMethod);
        Assert.Equal(201, stored.StatusCode);
        Assert.Equal(DateTimeKind.Utc, stored.ClientCreatedAtUtc.Kind);
        Assert.NotNull(stored.ResponseBodyJson);
    }

    [Fact]
    public async Task WriteEndpoint_204NoContent_StoresNullBodyAndReplaysWithoutReExecution()
    {
        using var testApp = CreateTestHost();
        using var client = testApp.Factory.CreateClient();

        var key = Guid.NewGuid().ToString();
        const string timestamp = "2026-12-02T07:40:00Z";

        var first = await SendWriteAsync(
            client,
            HttpMethod.Post,
            "/__test/idempotency/no-content",
            key,
            timestamp,
            body: null);

        Assert.Equal(HttpStatusCode.NoContent, first.StatusCode);
        Assert.Equal(1, testApp.State.NoContentExecutions);

        var replay = await SendWriteAsync(
            client,
            HttpMethod.Post,
            "/__test/idempotency/no-content",
            key,
            timestamp,
            body: null);

        Assert.Equal(HttpStatusCode.NoContent, replay.StatusCode);
        Assert.Empty(await replay.Content.ReadAsStringAsync());
        Assert.Equal(1, testApp.State.NoContentExecutions);

        using var scope = testApp.Factory.Services.CreateScope();
        var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();
        var record = await db.IdempotencyRecords
            .AsNoTracking()
            .SingleAsync(r => r.IdempotencyKey == Guid.Parse(key));

        Assert.Equal(204, record.StatusCode);
        Assert.Null(record.ResponseBodyJson);
    }

    [Fact]
    public async Task WriteEndpoint_ReusingSameIdempotencyKeyOnDifferentRouteOrMethod_Returns409Conflict()
    {
        using var testApp = CreateTestHost();
        using var client = testApp.Factory.CreateClient();

        var sharedKey = Guid.NewGuid().ToString();
        const string timestamp = "2026-12-02T07:45:00Z";

        var initial = await SendWriteAsync(
            client,
            HttpMethod.Post,
            "/__test/idempotency/items",
            sharedKey,
            timestamp,
            new TestWritePayload("قطعة"));

        Assert.Equal(HttpStatusCode.Created, initial.StatusCode);

        // 1. Different path with same method
        var differentPathRes = await SendWriteAsync(
            client,
            HttpMethod.Post,
            "/__test/idempotency/other",
            sharedKey,
            timestamp,
            new TestWritePayload("كرتونة"));

        Assert.Equal(HttpStatusCode.Conflict, differentPathRes.StatusCode);
        Assert.Equal(ProblemJsonMediaType, differentPathRes.Content.Headers.ContentType?.MediaType);
        using var diffPathDoc = await ParseJsonAsync(differentPathRes);
        Assert.Equal("IDEMPOTENCY_KEY_CONFLICT", diffPathDoc.RootElement.GetProperty("code").GetString());
        Assert.Equal(0, testApp.State.OtherExecutions);

        // 2. Same path with different HTTP method (PUT after POST)
        var differentMethodRes = await SendWriteAsync(
            client,
            HttpMethod.Put,
            "/__test/idempotency/items",
            sharedKey,
            timestamp,
            new TestWritePayload("تعديل"));

        Assert.Equal(HttpStatusCode.Conflict, differentMethodRes.StatusCode);
        Assert.Equal(ProblemJsonMediaType, differentMethodRes.Content.Headers.ContentType?.MediaType);
        using var diffMethodDoc = await ParseJsonAsync(differentMethodRes);
        Assert.Equal("IDEMPOTENCY_KEY_CONFLICT", diffMethodDoc.RootElement.GetProperty("code").GetString());
        Assert.Equal(0, testApp.State.PutItemsExecutions);
    }

    [Fact]
    public async Task WriteEndpoint_FailedRequest_DoesNotPersistIdempotencyRecord()
    {
        using var testApp = CreateTestHost();
        using var client = testApp.Factory.CreateClient();

        var key = Guid.NewGuid();
        var failedRes = await SendWriteAsync(
            client,
            HttpMethod.Post,
            "/__test/idempotency/fail",
            key.ToString(),
            "2026-12-02T07:50:00Z",
            body: null);

        Assert.Equal(HttpStatusCode.Conflict, failedRes.StatusCode);

        using var scope = testApp.Factory.Services.CreateScope();
        var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();
        var exists = await db.IdempotencyRecords.AnyAsync(r => r.IdempotencyKey == key);
        Assert.False(exists);
    }

    [Fact]
    public async Task WriteEndpoint_ConcurrentDuplicateIdempotencyKey_ExecutesHandlerOnlyOnceAndReplaysOriginalResult()
    {
        using var testApp = CreateTestHost();
        using var client = testApp.Factory.CreateClient();

        var key = Guid.NewGuid().ToString();
        const string timestamp = "2026-12-02T08:00:00Z";

        var req1Task = SendWriteAsync(
            client,
            HttpMethod.Post,
            "/__test/idempotency/slow-items",
            key,
            timestamp,
            new TestWritePayload("صنف أول"));

        await testApp.State.SlowEntered.Task.WaitAsync(TimeSpan.FromSeconds(5));

        var req2Task = SendWriteAsync(
            client,
            HttpMethod.Post,
            "/__test/idempotency/slow-items",
            key,
            timestamp,
            new TestWritePayload("صنف مكرر"));

        // Give Request 2 time to reach the filter before releasing Request 1.
        await Task.Delay(50);
        testApp.State.SlowRelease.TrySetResult();

        var responses = await Task.WhenAll(req1Task, req2Task);

        Assert.Equal(HttpStatusCode.Created, responses[0].StatusCode);
        Assert.Equal(HttpStatusCode.Created, responses[1].StatusCode);

        var body1 = await responses[0].Content.ReadFromJsonAsync<TestWriteResponse>();
        var body2 = await responses[1].Content.ReadFromJsonAsync<TestWriteResponse>();
        Assert.NotNull(body1);
        Assert.NotNull(body2);
        Assert.Equal(1, body1.ExecutionNumber);
        Assert.Equal(body1, body2);
        Assert.Equal(1, testApp.State.SlowItemsExecutions);
    }

    [Fact]
    public async Task WriteEndpoint_ConcurrentSameKeyOnDifferentRoute_WaitsAndReturns409ConflictWithoutExecutingSecondHandler()
    {
        using var testApp = CreateTestHost();
        using var client = testApp.Factory.CreateClient();

        var sharedKey = Guid.NewGuid().ToString();
        const string timestamp = "2026-12-02T08:05:00Z";

        var req1Task = SendWriteAsync(
            client,
            HttpMethod.Post,
            "/__test/idempotency/slow-items",
            sharedKey,
            timestamp,
            new TestWritePayload("صنف أول"));

        await testApp.State.SlowEntered.Task.WaitAsync(TimeSpan.FromSeconds(5));

        var req2Task = SendWriteAsync(
            client,
            HttpMethod.Post,
            "/__test/idempotency/other",
            sharedKey,
            timestamp,
            new TestWritePayload("مسار مختلف"));

        await Task.Delay(50);
        testApp.State.SlowRelease.TrySetResult();

        var res1 = await req1Task;
        var res2 = await req2Task;

        Assert.Equal(HttpStatusCode.Created, res1.StatusCode);
        Assert.Equal(HttpStatusCode.Conflict, res2.StatusCode);
        Assert.Equal(ProblemJsonMediaType, res2.Content.Headers.ContentType?.MediaType);

        using var conflictDoc = await ParseJsonAsync(res2);
        Assert.Equal("IDEMPOTENCY_KEY_CONFLICT", conflictDoc.RootElement.GetProperty("code").GetString());
        Assert.Equal(1, testApp.State.SlowItemsExecutions);
        Assert.Equal(0, testApp.State.OtherExecutions);
    }

    private TestHostScope CreateTestHost()
    {
        var state = new TestEndpointState();
        var logs = new CapturingLoggerSink();

        var factory = baseFactory.WithWebHostBuilder(builder =>
        {
            builder.ConfigureServices(services =>
            {
                services.AddValidation();
                services.AddSingleton(state);
                services.AddSingleton<ILogger<GlobalExceptionHandler>>(sp =>
                    new ForwardingCapturingLogger<GlobalExceptionHandler>(
                        sp.GetRequiredService<ILoggerFactory>().CreateLogger<GlobalExceptionHandler>(),
                        logs));
                services.AddTransient<IStartupFilter>(_ => new TestEndpointsStartupFilter(state));
            });
        });

        return new TestHostScope(factory, state, logs);
    }

    private static void MapTestEndpoints(IEndpointRouteBuilder app, TestEndpointState state)
    {
        var errors = app.MapGroup("/__test/errors").ExcludeFromDescription();

        errors.MapGet("/business-400", IResult () =>
            throw BusinessRuleException.BadRequest(
                "BACK_ENTRY_EXPIRED",
                "تاريخ الإدخال يتجاوز المهلة المسموحة."));

        errors.MapGet("/business-409", IResult () =>
            throw BusinessRuleException.Conflict(
                "DUPLICATE_NAME",
                "وحدة القياس مسجلة مسبقاً."));

        errors.MapPost("/body-validation", (TestValidatedRequest req) => Results.Ok(req));

        errors.MapGet("/typed-validation", () =>
            TypedResults.ValidationProblem(
                new Dictionary<string, string[]>(StringComparer.Ordinal)
                {
                    ["name"] = ["اسم الوحدة مطلوب."]
                }));

        errors.MapGet("/validation-exception", IResult () =>
            throw new ValidationException(
                new ValidationResult("رمز الوحدة مطلوب.", ["symbol"]),
                null,
                null));

        errors.MapGet("/unhandled", IResult () =>
            throw new InvalidOperationException("SECRET_DB_CONNECTION_FAILURE"));

        errors.MapGet("/bad-request-415", IResult () =>
            throw new BadHttpRequestException(
                "Unsupported media type",
                StatusCodes.Status415UnsupportedMediaType));

        var idempotency = app.MapGroup("/__test/idempotency")
            .ExcludeFromDescription()
            .RequireIdempotency();

        idempotency.MapPost("/items", (TestWritePayload payload) =>
        {
            var count = Interlocked.Increment(ref state.ItemsHandlerExecutions);
            var response = new TestWriteResponse(count, payload.Name);
            return Results.Created($"/__test/idempotency/items/{count}", response);
        });

        idempotency.MapPut("/items", (TestWritePayload payload) =>
        {
            var count = Interlocked.Increment(ref state.PutItemsExecutions);
            return Results.Ok(new TestWriteResponse(count, payload.Name));
        });

        idempotency.MapPost("/no-content", () =>
        {
            Interlocked.Increment(ref state.NoContentExecutions);
            return Results.NoContent();
        });

        idempotency.MapPost("/other", (TestWritePayload payload) =>
        {
            var count = Interlocked.Increment(ref state.OtherExecutions);
            return Results.Created($"/__test/idempotency/other/{count}", new TestWriteResponse(count, payload.Name));
        });

        idempotency.MapPost("/fail", IResult () =>
            throw BusinessRuleException.Conflict("DUPLICATE_NAME", "وحدة القياس مسجلة مسبقاً."));

        idempotency.MapPost("/slow-items", async (TestWritePayload payload, CancellationToken ct) =>
        {
            state.SlowEntered.TrySetResult();
            await state.SlowRelease.Task.WaitAsync(ct);
            var count = Interlocked.Increment(ref state.SlowItemsExecutions);
            var response = new TestWriteResponse(count, payload.Name);
            return Results.Created($"/__test/idempotency/slow-items/{count}", response);
        });
    }

    private static async Task<HttpResponseMessage> SendWriteAsync(
        HttpClient client,
        HttpMethod method,
        string path,
        string idempotencyKey,
        string clientCreatedAt,
        TestWritePayload? body)
    {
        using var req = new HttpRequestMessage(method, path);
        req.Headers.TryAddWithoutValidation(IdempotencyFilter.IdempotencyKeyHeader, idempotencyKey);
        req.Headers.TryAddWithoutValidation(IdempotencyFilter.ClientCreatedAtHeader, clientCreatedAt);

        if (body is not null)
        {
            req.Content = JsonContent.Create(body);
        }

        return await client.SendAsync(req);
    }

    private static async Task<JsonDocument> ParseJsonAsync(HttpResponseMessage response)
    {
        var content = await response.Content.ReadAsStringAsync();
        return JsonDocument.Parse(content);
    }

    private sealed class TestEndpointsStartupFilter(TestEndpointState state) : IStartupFilter
    {
        public Action<IApplicationBuilder> Configure(Action<IApplicationBuilder> next)
        {
            return app =>
            {
                next(app);
                app.UseRouting();
                app.UseEndpoints(endpoints => MapTestEndpoints(endpoints, state));
            };
        }
    }

    private sealed class TestHostScope(
        WebApplicationFactory<Program> factory,
        TestEndpointState state,
        CapturingLoggerSink logs) : IDisposable
    {
        public WebApplicationFactory<Program> Factory { get; } = factory;

        public TestEndpointState State { get; } = state;

        public CapturingLoggerSink Logs { get; } = logs;

        public void Dispose()
        {
            Factory.Dispose();
        }
    }

    private sealed class TestEndpointState
    {
        public int ItemsHandlerExecutions;
        public int PutItemsExecutions;
        public int NoContentExecutions;
        public int OtherExecutions;
        public int SlowItemsExecutions;
        public TaskCompletionSource SlowEntered { get; } = new(TaskCreationOptions.RunContinuationsAsynchronously);
        public TaskCompletionSource SlowRelease { get; } = new(TaskCreationOptions.RunContinuationsAsynchronously);
    }

    private sealed record TestWritePayload(string Name);

    private sealed record TestWriteResponse(int ExecutionNumber, string Name);

    private sealed record CapturedLogEntry(LogLevel Level, Exception? Exception, string Message);

    private sealed class CapturingLoggerSink
    {
        public List<CapturedLogEntry> Entries { get; } = [];
    }

    private sealed class ForwardingCapturingLogger<T>(
        ILogger inner,
        CapturingLoggerSink sink) : ILogger<T>
    {
        public IDisposable? BeginScope<TState>(TState state) where TState : notnull =>
            inner.BeginScope(state);

        public bool IsEnabled(LogLevel logLevel) => inner.IsEnabled(logLevel);

        public void Log<TState>(
            LogLevel logLevel,
            EventId eventId,
            TState state,
            Exception? exception,
            Func<TState, Exception?, string> formatter)
        {
            lock (sink.Entries)
            {
                sink.Entries.Add(new CapturedLogEntry(logLevel, exception, formatter(state, exception)));
            }

            inner.Log(logLevel, eventId, state, exception, formatter);
        }
    }
}

public sealed record TestValidatedRequest([Required] string Name);
