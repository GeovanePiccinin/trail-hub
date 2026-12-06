import { z } from "zod";
import type { StructuredContent } from "@/lib/structured-content";

export const CATALOG_PAGE_SIZE = 12;

const emptyToUndefined = (value: unknown) =>
  value === "" || value === null ? undefined : value;

export const catalogQuerySchema = z.object({
  q: z.preprocess(emptyToUndefined, z.string().trim().max(80).optional()),
  destination: z.preprocess(
    emptyToUndefined,
    z.string().trim().max(200).optional(),
  ),
  organizer: z.preprocess(
    emptyToUndefined,
    z.string().trim().max(200).optional(),
  ),
  date: z.preprocess(emptyToUndefined, z.iso.date().optional()),
  calendarMonth: z.preprocess(
    emptyToUndefined,
    z
      .string()
      .regex(/^\d{4}-(0[1-9]|1[0-2])$/)
      .optional(),
  ),
  period: z.preprocess(
    emptyToUndefined,
    z.enum(["weekend", "15days"]).optional(),
  ),
  category: z.preprocess(
    emptyToUndefined,
    z.enum(["weekend", "expedition"]).optional(),
  ),
  month: z.preprocess(
    emptyToUndefined,
    z
      .string()
      .regex(/^\d{4}-(0[1-9]|1[0-2])$/)
      .optional(),
  ),
  format: z.preprocess(
    emptyToUndefined,
    z.enum(["DAY_TRIP", "MULTI_DAY"]).optional(),
  ),
  difficulty: z.preprocess(
    emptyToUndefined,
    z.enum(["EASY", "MODERATE", "HARD", "UNCLASSIFIED"]).optional(),
  ),
  maxPrice: z.preprocess(
    emptyToUndefined,
    z.coerce.number().positive().max(1_000_000).optional(),
  ),
  hideSoldOut: z.preprocess(
    (value) => value === "1" || value === "on" || value === true,
    z.boolean(),
  ),
  sort: z.preprocess(
    emptyToUndefined,
    z.enum(["date", "price"]).default("date"),
  ),
  page: z.preprocess(
    emptyToUndefined,
    z.coerce.number().int().min(1).max(500).default(1),
  ),
});

export type CatalogQuery = z.output<typeof catalogQuerySchema>;

export interface CatalogTripCard {
  slug: string;
  title: string;
  destination: string | null;
  difficulty: "UNCLASSIFIED" | "EASY" | "MODERATE" | "HARD";
  distanceKm: number | null;
  format: "DAY_TRIP" | "MULTI_DAY" | null;
  departureAt: string | null;
  returnAt: string | null;
  startDate: string | null;
  endDate: string | null;
  basePrice: number | null;
  availability: "UNKNOWN" | "AVAILABLE" | "LAST_SPOTS" | "SOLD_OUT";
  coverImageId: string | null;
  coverAlt: string | null;
  images: { id: string; alt: string | null }[];
  highlights: string[];
  boarding: string | null;
  organizer: { name: string; slug: string };
}

export interface CatalogTripDetail extends Omit<CatalogTripCard, "organizer"> {
  description: string | null;
  descriptionBlocks: StructuredContent;
  itinerarySteps: StructuredContent;
  packingChecklist: StructuredContent;
  attractions: string[];
  elevationGainM: number | null;
  priceDetails: string | null;
  paymentConditions: string[];
  includedItems: string[];
  excludedItems: string[];
  includedDetails: StructuredContent;
  excludedDetails: StructuredContent;
  warnings: string | null;
  logisticsDetails: string | null;
  remainingSpots: number | null;
  stops: {
    type: "BOARDING" | "DROPOFF" | "STOP";
    name: string;
    time: string | null;
    notes: string | null;
  }[];
  organizer: {
    name: string;
    slug: string;
    description: string | null;
    whatsapp: string | null;
    instagramUrl: string | null;
    websiteUrl: string | null;
  };
}

export interface CatalogListResult {
  items: CatalogTripCard[];
  total: number;
  page: number;
  totalPages: number;
}

export const DIFFICULTY_LABEL = {
  EASY: "Leve",
  MODERATE: "Moderada",
  HARD: "Difícil",
  UNCLASSIFIED: "Não classificada",
} as const;
