namespace Erp.Api.Errors;

public static class ProblemDetailsExtensions
{
    /// <summary>
    /// Registers ProblemDetails customization with request path instances and Arabic validation messages.
    /// </summary>
    public static IServiceCollection AddErpProblemDetails(this IServiceCollection services)
    {
        services.AddProblemDetails(options =>
        {
            options.CustomizeProblemDetails = context =>
            {
                context.ProblemDetails.Instance ??= context.HttpContext.Request.Path;

                if (context.ProblemDetails is HttpValidationProblemDetails validationProblem)
                {
                    validationProblem.Extensions.TryAdd("code", "VALIDATION_ERROR");

                    if (string.IsNullOrWhiteSpace(validationProblem.Detail))
                    {
                        validationProblem.Detail = "يرجى تصحيح الحقول المطلوبة.";
                    }

                    if (string.IsNullOrWhiteSpace(validationProblem.Title)
                        || string.Equals(
                            validationProblem.Title,
                            "One or more validation errors occurred.",
                            StringComparison.Ordinal))
                    {
                        validationProblem.Title = "خطأ في التحقق من البيانات";
                    }
                }
            };
        });

        return services;
    }
}
