import { z } from "zod";
import type { StructuredContent } from "@/lib/structured-content";
import type {
  AvailabilityStatus,
  PublicationStatus,
  ReviewStatus,
  TripFormat,
  TripStopType,
} from "@/generated/prisma/enums";

export const tripListQuerySchema = z
  .object({
    search: z.string().trim().max(100).default(""),
    page: z.number().int().positive().default(1),
    pageSize: z.number().int().positive().max(100).default(20),
    sortBy: z
      .enum(["startDate", "createdAt", "updatedAt"])
      .default("startDate"),
    sortDirection: z.enum(["asc", "desc"]).default("desc"),
    reviewStatus: z
      .enum(["NOT_SUBMITTED", "PENDING", "APPROVED", "REJECTED"])
      .optional(),
  })
  .strict();

export type TripListQuery = z.output<typeof tripListQuerySchema>;

export const DEFAULT_REJECTION_REASON =
  "Revise as informações do passeio e envie novamente para revisão.";

export interface TripStopItem {
  type: TripStopType;
  name: string;
  time: string | null;
  notes: string | null;
}

export interface TripItem {
  id: string;
  slug: string;
  itineraryId: string;
  itinerary: {
    id: string;
    title: string;
    organizerId: string;
    organizer: { id: string; name: string };
  };
  startDate: string | null;
  endDate: string | null;
  departureAt: string | null;
  returnAt: string | null;
  stops: TripStopItem[];
  guides: { id: string; name: string }[];
  format: TripFormat | null;
  basePrice: number | null;
  priceDetails: string | null;
  paymentConditions: string[];
  includedItems: string[];
  excludedItems: string[];
  includedDetails: StructuredContent;
  excludedDetails: StructuredContent;
  warnings: string | null;
  logisticsDetails: string | null;
  availabilityStatus: AvailabilityStatus;
  remainingSpots: number | null;
  publicationStatus: PublicationStatus;
  reviewStatus: ReviewStatus;
  rejectionReason: string | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface TripListResult {
  items: TripItem[];
  total: number;
  page: number;
  pageSize: number;
  pageCount: number;
}

export interface TripItineraryOption {
  id: string;
  title: string;
  organizer: { id: string; name: string };
}

export interface TripSuggestions {
  includedItems: string[];
  excludedItems: string[];
  paymentConditions: string[];
  stops: string[];
}
