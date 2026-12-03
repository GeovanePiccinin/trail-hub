import { z } from "zod";

export const guideListQuerySchema = z
  .object({
    search: z.string().trim().max(100).default(""),
    page: z.number().int().positive().default(1),
    pageSize: z.number().int().positive().max(100).default(20),
    sortBy: z.enum(["name", "createdAt", "updatedAt"]).default("name"),
    sortDirection: z.enum(["asc", "desc"]).default("asc"),
  })
  .strict();

export type GuideListQuery = z.output<typeof guideListQuerySchema>;

export interface GuideItem {
  id: string;
  organizerId: string;
  name: string;
  email: string | null;
  cadastur: string | null;
  createdAt: Date;
  updatedAt: Date;
  organizer: { id: string; name: string };
}

export interface GuideListResult {
  items: GuideItem[];
  total: number;
  page: number;
  pageSize: number;
  pageCount: number;
}

// Sem e-mail ou cadastur: usado apenas para selecionar guias no passeio.
export interface GuideOption {
  id: string;
  name: string;
  organizerId: string;
}
