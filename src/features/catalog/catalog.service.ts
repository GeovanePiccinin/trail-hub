import { getStorage } from "@/lib/storage/storage";
import { catalogQuerySchema, type CatalogQuery } from "./catalog.query";
import * as repository from "./catalog.repository";

export function parseCatalogQuery(
  params: Record<string, string | string[] | undefined>,
): CatalogQuery {
  const flat = Object.fromEntries(
    Object.entries(params).map(([key, value]) => [
      key,
      Array.isArray(value) ? value[0] : value,
    ]),
  );
  const parsed = catalogQuerySchema.safeParse(flat);
  // Parâmetros inválidos na URL pública caem nos padrões em vez de erro.
  return parsed.success ? parsed.data : catalogQuerySchema.parse({});
}

export const listTrips = repository.listEligible;
export const getFilterOptions = repository.listFilterOptions;
export const getCalendarDays = repository.listCalendarDays;
export const getTrip = repository.findEligibleBySlug;
export const getOrganizer = repository.findActiveOrganizer;

export async function getPublicImage(id: string) {
  const image = await repository.findEligibleImage(id);
  if (!image) return null;
  const data = await getStorage().get(image.storageKey);
  return data ? { data, contentType: image.contentType } : null;
}
