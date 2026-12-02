using Erp.Core.Common;

namespace Erp.Tests;

public sealed class ArabicNormalizerTests
{
    [Theory]
    [InlineData("أكياس", "اكياس")]
    [InlineData("إبرة", "ابره")]
    [InlineData("آلة", "اله")]
    [InlineData("كبرى", "كبري")]
    public void Normalize_FoldsAlefVariantsTaaMarbutaAndAlefMaksura(string input, string expected)
    {
        Assert.Equal(expected, ArabicNormalizer.Normalize(input));
    }

    [Theory]
    [InlineData("  كِيلُو   غَرَام  ", "كيلو غرام")]
    [InlineData("كـيـلـو", "كيلو")]
    [InlineData("كغ\t\n  صافي", "كغ صافي")]
    [InlineData("  ـً  كيلو  ـٌ  ", "كيلو")]
    public void Normalize_StripsDiacriticsTatweelAndCollapsesWhitespace(string input, string expected)
    {
        Assert.Equal(expected, ArabicNormalizer.Normalize(input));
    }

    [Theory]
    [InlineData("علبة", "علبه")]
    [InlineData("  أوقية  ", "اوقيه")]
    [InlineData("كرتونة", "كرتونه")]
    [InlineData("Kg", "kg")]
    [InlineData("  BOX   Large ", "box large")]
    public void Normalize_MatchesEquivalentArabicAndLatinVariants(string left, string right)
    {
        Assert.Equal(ArabicNormalizer.Normalize(left), ArabicNormalizer.Normalize(right));
    }

    [Theory]
    [InlineData("")]
    [InlineData("   ")]
    [InlineData("ـًٌٍ")]
    public void Normalize_ReturnsEmptyForWhitespaceOrDiacriticsOnly(string input)
    {
        Assert.Equal(string.Empty, ArabicNormalizer.Normalize(input));
    }
}
