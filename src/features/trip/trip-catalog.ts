import { readFile, stat } from "node:fs/promises";
import path from "node:path";
import { z } from "zod";
import { normalizeTags } from "@/lib/tag-list";

const catalogSchema = z.object({
  includedItems: z.array(z.string()).default([]),
  excludedItems: z.array(z.string()).default([]),
  paymentConditions: z.array(z.string()).default([]),
  stops: z.array(z.string()).default([]),
});

export type TripCatalog = z.output<typeof catalogSchema>;

const emptyCatalog: TripCatalog = {
  includedItems: [],
  excludedItems: [],
  paymentConditions: [],
  stops: [],
};

const catalogPath = path.join(process.cwd(), "config", "trip-catalog.json");
let cache: { mtimeMs: number; catalog: TripCatalog } | undefined;

// Lido em tempo de execução e recarregado quando o arquivo muda.
export async function loadTripCatalog(): Promise<TripCatalog> {
  try {
    const { mtimeMs } = await stat(catalogPath);
    if (cache?.mtimeMs === mtimeMs) return cache.catalog;

    const parsed = catalogSchema.parse(
      JSON.parse(await readFile(catalogPath, "utf8")),
    );
    const catalog: TripCatalog = {
      includedItems: normalizeTags(parsed.includedItems),
      excludedItems: normalizeTags(parsed.excludedItems),
      paymentConditions: normalizeTags(parsed.paymentConditions),
      stops: normalizeTags(parsed.stops),
    };
    cache = { mtimeMs, catalog };
    return catalog;
  } catch (error) {
    console.warn("Catálogo de passeios indisponível.", error);
    return cache?.catalog ?? emptyCatalog;
  }
}
