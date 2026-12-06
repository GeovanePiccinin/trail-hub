import type { CatalogTripCard } from "./catalog.query";

const TZ = "America/Sao_Paulo";

export function formatPrice(value: number | null): string {
  if (value === null) return "Sob consulta";
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
  }).format(value);
}

export function formatDeparture(
  trip: Pick<CatalogTripCard, "departureAt" | "startDate">,
  withTime = false,
): string | null {
  if (trip.departureAt) {
    return new Intl.DateTimeFormat("pt-BR", {
      timeZone: TZ,
      weekday: "short",
      day: "2-digit",
      month: "short",
      ...(withTime ? { hour: "2-digit", minute: "2-digit" } : {}),
    }).format(new Date(trip.departureAt));
  }
  if (trip.startDate) {
    return new Intl.DateTimeFormat("pt-BR", {
      timeZone: "UTC",
      weekday: "short",
      day: "2-digit",
      month: "short",
    }).format(new Date(trip.startDate));
  }
  return null;
}

function dayKey(iso: string, timeZone: string): number {
  const [y, m, d] = new Intl.DateTimeFormat("en-CA", { timeZone })
    .format(new Date(iso))
    .split("-")
    .map(Number);
  return Date.UTC(y, m - 1, d) / 86_400_000;
}

export function formatDuration(
  trip: Pick<
    CatalogTripCard,
    "format" | "departureAt" | "returnAt" | "startDate" | "endDate"
  >,
): string | null {
  if (trip.format === "DAY_TRIP") return "Bate-volta";
  let days: number | null = null;
  if (trip.startDate && trip.endDate) {
    days = dayKey(trip.endDate, "UTC") - dayKey(trip.startDate, "UTC") + 1;
  } else if (trip.departureAt && trip.returnAt) {
    days = dayKey(trip.returnAt, TZ) - dayKey(trip.departureAt, TZ) + 1;
  }
  if (days === null || days < 1) return null;
  return days === 1 ? "Bate-volta" : `${days} dias`;
}

export function formatFormat(format: CatalogTripCard["format"]): string | null {
  if (format === "DAY_TRIP") return "Bate-volta";
  if (format === "MULTI_DAY") return "Multi-dias";
  return null;
}

export function buildWhatsAppLink(
  whatsapp: string | null,
  title: string,
  when: string | null,
): string | null {
  const digits = whatsapp?.replace(/\D/g, "") ?? "";
  if (digits.length < 10) return null;
  const number = digits.length <= 11 ? `55${digits}` : digits;
  const text = `Olá! Tenho interesse no passeio "${title}"${
    when ? ` (${when})` : ""
  }. Ainda há vagas?`;
  return `https://wa.me/${number}?text=${encodeURIComponent(text)}`;
}

export function upcomingMonths(count = 12): { value: string; label: string }[] {
  const [year, month] = new Intl.DateTimeFormat("en-CA", {
    timeZone: TZ,
    year: "numeric",
    month: "2-digit",
  })
    .format(new Date())
    .split("-")
    .map(Number);
  return Array.from({ length: count }, (_, index) => {
    const date = new Date(Date.UTC(year, month - 1 + index, 1));
    const value = `${date.getUTCFullYear()}-${String(
      date.getUTCMonth() + 1,
    ).padStart(2, "0")}`;
    const label = new Intl.DateTimeFormat("pt-BR", {
      timeZone: "UTC",
      month: "long",
      year: "numeric",
    }).format(date);
    return { value, label };
  });
}
