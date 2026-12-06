import { z } from "zod";
import type { Difficulty } from "@/generated/prisma/enums";
import type { StructuredContent } from "@/lib/structured-content";

export const itineraryListQuerySchema = z
  .object({
    search: z.string().trim().max(100).default(""),
    page: z.number().int().positive().default(1),
    pageSize: z.number().int().positive().max(100).default(20),
    sortBy: z
      .enum(["title", "difficulty", "createdAt", "updatedAt"])
      .default("updatedAt"),
    sortDirection: z.enum(["asc", "desc"]).default("desc"),
  })
  .strict();

export type ItineraryListQuery = z.output<typeof itineraryListQuerySchema>;

export interface ItineraryItem {
  id: string;
  organizerId: string;
  title: string;
  description: string | null;
  descriptionBlocks: StructuredContent;
  itinerarySteps: StructuredContent;
  packingChecklist: StructuredContent;
  mainDestination: string | null;
  additionalDestinations: string[];
  attractions: string[];
  activityType: string | null;
  difficulty: Difficulty;
  difficultyOriginal: string | null;
  distanceKm: number | null;
  elevationGainM: number | null;
  createdAt: Date;
  updatedAt: Date;
  organizer: { id: string; name: string };
}

export interface ItineraryListResult {
  items: ItineraryItem[];
  total: number;
  page: number;
  pageSize: number;
  pageCount: number;
}

export interface ItineraryOrganizerOption {
  id: string;
  name: string;
}
