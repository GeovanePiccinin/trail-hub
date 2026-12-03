import { z } from "zod";

export function normalizeTags(values: string[]): string[] {
  const seen = new Set<string>();
  const result: string[] = [];
  for (const value of values) {
    const tag = value.trim();
    const key = tag.toLocaleLowerCase("pt-BR");
    if (!tag || seen.has(key)) continue;
    seen.add(key);
    result.push(tag);
  }
  return result;
}

export const tagList = (maxItems = 50, maxLength = 200) =>
  z
    .union([z.array(z.string()), z.string()])
    .nullish()
    .transform((value) =>
      normalizeTags(
        Array.isArray(value) ? value : value ? value.split(/\r?\n/) : [],
      ),
    )
    .pipe(z.array(z.string().max(maxLength)).max(maxItems));
