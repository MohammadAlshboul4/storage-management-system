using System.Text.RegularExpressions;

namespace Erp.Core.Common;

public static partial class ArabicNormalizer
{
    public static string Normalize(string? input)
    {
        if (string.IsNullOrWhiteSpace(input))
        {
            return string.Empty;
        }

        var stripped = ArabicDiacriticsRegex().Replace(input.Trim(), string.Empty);
        var folded = AlefVariantsRegex().Replace(stripped, "ا")
            .Replace('ة', 'ه')
            .Replace('ى', 'ي');

        return WhitespaceRegex().Replace(folded, " ").Trim().ToLowerInvariant();
    }

    [GeneratedRegex(@"[\u064B-\u065F\u0670\u0640]", RegexOptions.CultureInvariant)]
    private static partial Regex ArabicDiacriticsRegex();

    [GeneratedRegex(@"[أإآ]", RegexOptions.CultureInvariant)]
    private static partial Regex AlefVariantsRegex();

    [GeneratedRegex(@"\s+", RegexOptions.CultureInvariant)]
    private static partial Regex WhitespaceRegex();
}
