using System.Globalization;
using System.Text.Json;
using Erp.Core.Common;
using Erp.Core.Data;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Options;

namespace Erp.Api.Security;

public static class IdempotencyEndpointExtensions
{
    public static RouteHandlerBuilder RequireIdempotency(this RouteHandlerBuilder builder)
    {
        return builder.AddEndpointFilter<IdempotencyFilter>();
    }

    public static RouteGroupBuilder RequireIdempotency(this RouteGroupBuilder builder)
    {
        return builder.AddEndpointFilter<IdempotencyFilter>();
    }
}

public sealed class IdempotencyFilter(
    AppDbContext db,
    BusinessClock clock,
    IOptions<Microsoft.AspNetCore.Http.Json.JsonOptions> jsonOptions) : IEndpointFilter
{
    public const string IdempotencyKeyHeader = "Idempotency-Key";
    public const string ClientCreatedAtHeader = "X-Client-Created-At";

    private static readonly KeyLockPool KeyLocks = new();

    public async ValueTask<object?> InvokeAsync(
        EndpointFilterInvocationContext context,
        EndpointFilterDelegate next)
    {
        var httpContext = context.HttpContext;
        var method = httpContext.Request.Method;

        if (!IsWriteMethod(method))
        {
            return await next(context);
        }

        if (!TryGetIdempotencyKey(httpContext.Request.Headers, out var idempotencyKey))
        {
            return CreateProblemResult(
                httpContext,
                StatusCodes.Status400BadRequest,
                "طلب غير صالح",
                "ترويسة Idempotency-Key مفقودة أو غير صالحة.",
                "INVALID_IDEMPOTENCY_KEY");
        }

        if (!TryGetClientCreatedAtUtc(httpContext.Request.Headers, out var clientCreatedAtUtc))
        {
            return CreateProblemResult(
                httpContext,
                StatusCodes.Status400BadRequest,
                "طلب غير صالح",
                "ترويسة X-Client-Created-At مفقودة أو غير صالحة.",
                "INVALID_CLIENT_TIMESTAMP");
        }

        var normalizedMethod = method.ToUpperInvariant();
        var normalizedPath = NormalizePath(httpContext.Request.Path.Value);
        var ct = httpContext.RequestAborted;

        using var _ = await KeyLocks.AcquireAsync(idempotencyKey, ct);

        var existing = await db.IdempotencyRecords
            .AsNoTracking()
            .SingleOrDefaultAsync(r => r.IdempotencyKey == idempotencyKey, ct);

        if (existing is not null)
        {
            return CreateReplayOrConflictResult(httpContext, existing, normalizedMethod, normalizedPath);
        }

        var result = await next(context);
        var (statusCode, value, shouldCache) = ExtractOutcome(result);

        if (!shouldCache)
        {
            return result;
        }

        var responseBodyJson = value is null
            ? null
            : JsonSerializer.Serialize(value, jsonOptions.Value.SerializerOptions);

        var record = new IdempotencyRecord
        {
            IdempotencyKey = idempotencyKey,
            RequestPath = normalizedPath,
            HttpMethod = normalizedMethod,
            ClientCreatedAtUtc = clientCreatedAtUtc,
            StatusCode = statusCode,
            ResponseBodyJson = responseBodyJson,
            CreatedAtUtc = clock.UtcNow
        };

        db.IdempotencyRecords.Add(record);

        try
        {
            await db.SaveChangesAsync(ct);
        }
        catch (DbUpdateException)
        {
            db.Entry(record).State = EntityState.Detached;

            var concurrent = await db.IdempotencyRecords
                .AsNoTracking()
                .SingleOrDefaultAsync(r => r.IdempotencyKey == idempotencyKey, ct);

            if (concurrent is not null)
            {
                return CreateReplayOrConflictResult(
                    httpContext,
                    concurrent,
                    normalizedMethod,
                    normalizedPath);
            }

            throw;
        }

        return result;
    }

    private static bool IsWriteMethod(string method)
    {
        return HttpMethods.IsPost(method)
            || HttpMethods.IsPut(method)
            || HttpMethods.IsPatch(method)
            || HttpMethods.IsDelete(method);
    }

    private static bool TryGetSingleHeaderValue(
        IHeaderDictionary headers,
        string headerName,
        out string value)
    {
        value = string.Empty;

        if (!headers.TryGetValue(headerName, out var values) || values.Count != 1)
        {
            return false;
        }

        var raw = values[0];
        if (string.IsNullOrWhiteSpace(raw))
        {
            return false;
        }

        value = raw.Trim();
        return true;
    }

    private static bool TryGetIdempotencyKey(IHeaderDictionary headers, out Guid idempotencyKey)
    {
        idempotencyKey = Guid.Empty;

        if (!TryGetSingleHeaderValue(headers, IdempotencyKeyHeader, out var trimmed))
        {
            return false;
        }

        return Guid.TryParse(trimmed, out idempotencyKey) && idempotencyKey != Guid.Empty;
    }

    private static bool TryGetClientCreatedAtUtc(IHeaderDictionary headers, out DateTime clientCreatedAtUtc)
    {
        clientCreatedAtUtc = default;

        if (!TryGetSingleHeaderValue(headers, ClientCreatedAtHeader, out var trimmed))
        {
            return false;
        }

        if (!trimmed.Contains('T', StringComparison.OrdinalIgnoreCase))
        {
            return false;
        }

        var hasUtcSuffix = trimmed.EndsWith("Z", StringComparison.OrdinalIgnoreCase)
            || trimmed.EndsWith("+00:00", StringComparison.Ordinal)
            || trimmed.EndsWith("-00:00", StringComparison.Ordinal);

        if (!hasUtcSuffix)
        {
            return false;
        }

        if (!DateTimeOffset.TryParse(
                trimmed,
                CultureInfo.InvariantCulture,
                DateTimeStyles.None,
                out var dto))
        {
            return false;
        }

        if (dto.Offset != TimeSpan.Zero)
        {
            return false;
        }

        clientCreatedAtUtc = dto.UtcDateTime;
        return true;
    }

    private static string NormalizePath(string? path)
    {
        if (string.IsNullOrWhiteSpace(path))
        {
            return "/";
        }

        return path.Length > 1 ? path.TrimEnd('/') : path;
    }

    private static IResult CreateReplayOrConflictResult(
        HttpContext httpContext,
        IdempotencyRecord existing,
        string normalizedMethod,
        string normalizedPath)
    {
        if (!string.Equals(existing.HttpMethod, normalizedMethod, StringComparison.OrdinalIgnoreCase)
            || !string.Equals(existing.RequestPath, normalizedPath, StringComparison.OrdinalIgnoreCase))
        {
            return CreateProblemResult(
                httpContext,
                StatusCodes.Status409Conflict,
                "تعارض في البيانات",
                "مفتاح منع التكرار (Idempotency-Key) مستخدم مسبقاً مع مسار أو عملية مختلفة.",
                "IDEMPOTENCY_KEY_CONFLICT");
        }

        if (existing.ResponseBodyJson is null)
        {
            return Results.StatusCode(existing.StatusCode);
        }

        return Results.Content(
            existing.ResponseBodyJson,
            "application/json; charset=utf-8",
            statusCode: existing.StatusCode);
    }

    private static (int StatusCode, object? Value, bool ShouldCache) ExtractOutcome(object? result)
    {
        if (result is IResult httpResult)
        {
            var unwrapped = httpResult;
            while (unwrapped is INestedHttpResult nested)
            {
                unwrapped = nested.Result;
            }

            var statusCode = (unwrapped as IStatusCodeHttpResult)?.StatusCode ?? StatusCodes.Status200OK;
            var value = (unwrapped as IValueHttpResult)?.Value;
            return (statusCode, value, statusCode is >= 200 and < 300);
        }

        return (StatusCodes.Status200OK, result, true);
    }

    private static IResult CreateProblemResult(
        HttpContext httpContext,
        int statusCode,
        string title,
        string detail,
        string code)
    {
        return Results.Problem(
            new ProblemDetails
            {
                Status = statusCode,
                Title = title,
                Detail = detail,
                Instance = httpContext.Request.Path,
                Extensions = { ["code"] = code }
            });
    }

    private sealed class KeyLockPool
    {
        private readonly Lock _gate = new();
        private readonly Dictionary<Guid, KeyLockEntry> _entries = [];

        public async ValueTask<IDisposable> AcquireAsync(Guid key, CancellationToken ct)
        {
            KeyLockEntry entry;
            lock (_gate)
            {
                if (!_entries.TryGetValue(key, out entry!))
                {
                    entry = new KeyLockEntry();
                    _entries[key] = entry;
                }

                entry.RefCount++;
            }

            try
            {
                await entry.Semaphore.WaitAsync(ct);
            }
            catch
            {
                Release(key, entry, semaphoreAcquired: false);
                throw;
            }

            return new Releaser(this, key, entry);
        }

        private void Release(Guid key, KeyLockEntry entry, bool semaphoreAcquired)
        {
            if (semaphoreAcquired)
            {
                entry.Semaphore.Release();
            }

            lock (_gate)
            {
                entry.RefCount--;
                if (entry.RefCount == 0)
                {
                    _entries.Remove(key);
                    entry.Semaphore.Dispose();
                }
            }
        }

        private sealed class KeyLockEntry
        {
            public SemaphoreSlim Semaphore { get; } = new(1, 1);

            public int RefCount { get; set; }
        }

        private sealed class Releaser(KeyLockPool pool, Guid key, KeyLockEntry entry) : IDisposable
        {
            public void Dispose()
            {
                pool.Release(key, entry, semaphoreAcquired: true);
            }
        }
    }
}
