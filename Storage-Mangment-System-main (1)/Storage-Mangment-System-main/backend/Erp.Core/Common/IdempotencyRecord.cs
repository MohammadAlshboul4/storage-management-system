namespace Erp.Core.Common;

public sealed class IdempotencyRecord
{
    public long Id { get; set; }

    public Guid IdempotencyKey { get; set; }

    public string RequestPath { get; set; } = string.Empty;

    public string HttpMethod { get; set; } = string.Empty;

    public DateTime ClientCreatedAtUtc { get; set; }

    public int StatusCode { get; set; }

    public string? ResponseBodyJson { get; set; }

    public DateTime CreatedAtUtc { get; set; }
}
