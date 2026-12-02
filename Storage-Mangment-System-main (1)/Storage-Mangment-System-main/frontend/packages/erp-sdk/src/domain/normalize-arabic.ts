const ARABIC_DIACRITICS_REGEX = /[\u064B-\u065F\u0670\u0640]/g;

/**
 * Normalizes Arabic and Latin text for duplicate detection and search,
 * matching the backend ArabicNormalizer rules:
 * - Strips diacritics (tashkeel) and tatweel
 * - Folds أ / إ / آ → ا
 * - Folds ة → ه
 * - Folds ى → ي
 * - Trims and collapses repeated whitespace
 */
export function normalizeArabic(input: string): string {
  return input
    .trim()
    .replace(ARABIC_DIACRITICS_REGEX, "")
    .replace(/[أإآ]/g, "ا")
    .replace(/ة/g, "ه")
    .replace(/ى/g, "ي")
    .replace(/\s+/g, " ")
    .toLowerCase();
}
