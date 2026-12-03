import { z } from "zod";

export const accountListQuerySchema = z
  .object({
    search: z.string().trim().max(100).default(""),
    page: z.number().int().positive().default(1),
    pageSize: z.number().int().positive().max(100).default(20),
    sortBy: z.enum(["name", "email", "isActive", "createdAt"]).default("name"),
    sortDirection: z.enum(["asc", "desc"]).default("asc"),
  })
  .strict();

export type AccountListQuery = z.output<typeof accountListQuerySchema>;
export interface AccountItem {
  id: string;
  name: string;
  email: string;
  isActive: boolean;
  organizer: { id: string; name: string };
  createdAt: Date;
}
export interface AccountListResult {
  items: AccountItem[];
  total: number;
  page: number;
  pageSize: number;
  pageCount: number;
}
