namespace Erp.Core.Common;

public sealed class BusinessRuleException : Exception
{
    public BusinessRuleException(string code, string detail, int statusCode = 400)
        : base(ValidateDetail(detail))
    {
        Code = ValidateCode(code);
        StatusCode = ValidateStatusCode(statusCode);
    }

    public BusinessRuleException(
        string code,
        string detail,
        int statusCode,
        Exception innerException)
        : base(ValidateDetail(detail), innerException)
    {
        Code = ValidateCode(code);
        StatusCode = ValidateStatusCode(statusCode);
    }

    public string Code { get; }

    public int StatusCode { get; }

    public static BusinessRuleException BadRequest(string code, string detail)
    {
        return new BusinessRuleException(code, detail, 400);
    }

    public static BusinessRuleException Conflict(string code, string detail)
    {
        return new BusinessRuleException(code, detail, 409);
    }

    private static string ValidateCode(string code)
    {
        ArgumentException.ThrowIfNullOrWhiteSpace(code);
        return code;
    }

    private static string ValidateDetail(string detail)
    {
        ArgumentException.ThrowIfNullOrWhiteSpace(detail);
        return detail;
    }

    private static int ValidateStatusCode(int statusCode)
    {
        if (statusCode is < 400 or > 499)
        {
            throw new ArgumentOutOfRangeException(
                nameof(statusCode),
                statusCode,
                "Business rule status code must be a 4xx client error status.");
        }

        return statusCode;
    }
}
