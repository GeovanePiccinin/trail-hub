export function createTripSlugBase(
  itineraryTitle: string,
  startDate: Date | null,
): string {
  const title =
    itineraryTitle
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 80)
      .replace(/-+$/g, "") || "passeio";

  return `${title}-${startDate ? startDate.toISOString().slice(0, 10) : "sem-data"}`;
}
