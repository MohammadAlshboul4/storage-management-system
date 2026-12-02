using System.ComponentModel.DataAnnotations;
using Erp.Core.Common;
using Microsoft.AspNetCore.Diagnostics;
using Microsoft.AspNetCore.Mvc;

namespace Erp.Api.Errors;

public sealed partial class GlobalExceptionHandler(
    IProblemDetailsService problemDetailsService,
    ILogger<GlobalExceptionHandler> logger) : IExceptionHandler
{
    public async ValueTask<bool> TryHandleAsync(
        HttpContext httpContext,
        Exception exception,
        CancellationToken cancellationToken)
    {
        ProblemDetails problemDetails;

        switch (exception)
        {
            case BusinessRuleException businessRule:
                LogBusinessRuleViolation(
                    logger,
                    businessRule.Code,
                    businessRule.StatusCode,
                    httpContext.Request.Method,
                    httpContext.Request.Path,
                    businessRule.Message);

                httpContext.Response.StatusCode = businessRule.StatusCode;
                problemDetails = new ProblemDetails
                {
                    Status = businessRule.StatusCode,
                    Title = businessRule.StatusCode == StatusCodes.Status409Conflict
                        ? "تعارض في البيانات"
                        : "طلب غير صالح",
                    Detail = businessRule.Message,
                    Extensions = { ["code"] = businessRule.Code }
                };
                break;

            case ValidationException validationEx:
                var errors = BuildValidationErrors(validationEx);
                httpContext.Response.StatusCode = StatusCodes.Status400BadRequest;
                problemDetails = new HttpValidationProblemDetails(errors)
                {
                    Status = StatusCodes.Status400BadRequest
                };
                break;

            case BadHttpRequestException badRequest:
                LogMalformedHttpRequest(
                    logger,
                    badRequest,
                    httpContext.Request.Method,
                    httpContext.Request.Path);

                httpContext.Response.StatusCode = badRequest.StatusCode;
                if (badRequest.StatusCode == StatusCodes.Status400BadRequest)
                {
                    const string badRequestDetail = "البيانات المرسلة غير صالحة. يرجى التحقق من صيغة الطلب.";
                    problemDetails = new HttpValidationProblemDetails(
                        new Dictionary<string, string[]>(StringComparer.Ordinal)
                        {
                            [string.Empty] = [badRequestDetail]
                        })
                    {
                        Status = StatusCodes.Status400BadRequest,
                        Detail = badRequestDetail
                    };
                }
                else
                {
                    problemDetails = new ProblemDetails
                    {
                        Status = badRequest.StatusCode,
                        Title = "طلب غير صالح",
                        Detail = "تعذر معالجة الطلب بصيغته الحالية."
                    };
                }
                break;

            default:
                LogUnhandledException(
                    logger,
                    exception,
                    httpContext.Request.Method,
                    httpContext.Request.Path);

                httpContext.Response.StatusCode = StatusCodes.Status500InternalServerError;
                problemDetails = new ProblemDetails
                {
                    Status = StatusCodes.Status500InternalServerError,
                    Title = "خطأ داخلي في الخادم",
                    Detail = "حدث خطأ غير متوقع في الخادم. يرجى المحاولة لاحقاً."
                };
                break;
        }

        // Never pass Exception into ProblemDetailsContext so stack traces/messages never leak in Development.
        return await problemDetailsService.TryWriteAsync(new ProblemDetailsContext
        {
            HttpContext = httpContext,
            ProblemDetails = problemDetails
        });
    }

    private static Dictionary<string, string[]> BuildValidationErrors(ValidationException validationEx)
    {
        var message = validationEx.ValidationResult?.ErrorMessage;
        if (string.IsNullOrWhiteSpace(message))
        {
            message = string.IsNullOrWhiteSpace(validationEx.Message)
                ? "قيمة غير صالحة."
                : validationEx.Message;
        }

        var memberNames = validationEx.ValidationResult?.MemberNames
            .Where(name => !string.IsNullOrWhiteSpace(name))
            .Distinct(StringComparer.Ordinal)
            .ToArray();

        if (memberNames is { Length: > 0 })
        {
            return memberNames.ToDictionary(
                name => name,
                _ => new[] { message },
                StringComparer.Ordinal);
        }

        return new Dictionary<string, string[]>(StringComparer.Ordinal)
        {
            [string.Empty] = [message]
        };
    }

    [LoggerMessage(
        Level = LogLevel.Warning,
        Message = "Business rule violation {Code} ({StatusCode}) on {Method} {Path}: {Detail}")]
    private static partial void LogBusinessRuleViolation(
        ILogger logger,
        string code,
        int statusCode,
        string method,
        PathString path,
        string detail);

    [LoggerMessage(
        Level = LogLevel.Warning,
        Message = "Malformed HTTP request on {Method} {Path}")]
    private static partial void LogMalformedHttpRequest(
        ILogger logger,
        Exception exception,
        string method,
        PathString path);

    [LoggerMessage(
        Level = LogLevel.Error,
        Message = "Unhandled exception on {Method} {Path}")]
    private static partial void LogUnhandledException(
        ILogger logger,
        Exception exception,
        string method,
        PathString path);
}
