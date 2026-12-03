import { z } from "zod";

export const organizerListQuerySchema = z
  .object({
    search: z.string().trim().max(100).default(""),
    status: z.enum(["all", "active", "inactive"]).default("all"),
    page: z.number().int().positive().default(1),
    pageSize: z.number().int().positive().max(100).default(20),
    sortBy: z.enum(["name", "isActive", "createdAt"]).default("name"),
    sortDirection: z.enum(["asc", "desc"]).default("asc"),
  })
  .strict();

export type OrganizerListQuery = z.output<typeof organizerListQuerySchema>;
export interface OrganizerItem {
  id: string;
  name: string;
  slug: string;
  isActive: boolean;
  description: string | null;
  whatsapp: string | null;
  instagramUrl: string | null;
  websiteUrl: string | null;
  createdAt: Date;
  updatedAt: Date;
}
export interface OrganizerListResult {
  items: OrganizerItem[];
  total: number;
  page: number;
  pageSize: number;
  pageCount: number;
}
