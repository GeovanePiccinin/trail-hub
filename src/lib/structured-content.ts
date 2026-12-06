import { z } from "zod";

export const structuredContentSchema = z
  .array(
    z
      .object({
        title: z.string().trim().min(1, "Informe o título.").max(200),
        text: z.string().trim().min(1, "Informe a descrição.").max(2000),
      })
      .strict(),
  )
  .max(20)
  .default([]);

export type StructuredContent = z.output<typeof structuredContentSchema>;
