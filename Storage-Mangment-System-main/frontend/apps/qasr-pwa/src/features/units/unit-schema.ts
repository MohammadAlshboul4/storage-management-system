import { z } from "zod";

export const createUnitSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "اسم الوحدة مطلوب")
    .max(50, "اسم الوحدة يجب ألا يتجاوز 50 حرفاً"),
  symbol: z
    .string()
    .trim()
    .min(1, "رمز الوحدة مطلوب")
    .max(16, "رمز الوحدة يجب ألا يتجاوز 16 حرفاً"),
});

type CreateUnitFormValues = z.infer<typeof createUnitSchema>;

export function validateUnitField<K extends keyof CreateUnitFormValues>(
  fieldName: K,
  value: string,
): string | undefined {
  const result = createUnitSchema.shape[fieldName].safeParse(value);
  if (!result.success) {
    return result.error.issues[0]?.message;
  }
  return undefined;
}
