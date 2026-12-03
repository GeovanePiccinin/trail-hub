import { z } from "zod";

const id = z.string().trim().min(1);

const optionalText = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .nullish()
    .transform((value) => value || null);

const fields = {
  name: z.string().trim().min(1, "Informe o nome.").max(200),
  email: z
    .string()
    .trim()
    .max(254)
    .nullish()
    .transform((value) => value || null)
    .pipe(z.email("Informe um e-mail válido.").nullable()),
  cadastur: optionalText(50),
};

export const createGuideSchema = z.object(fields).strict();
export const guideFormSchema = createGuideSchema
  .extend({ organizerId: z.string().optional() })
  .strict();
export const createAdminGuideSchema = createGuideSchema
  .extend({ organizerId: id })
  .strict();
export const updateGuideSchema = createGuideSchema.extend({ id }).strict();
export const guideIdSchema = z.object({ id }).strict();

export type GuideFormInput = z.input<typeof guideFormSchema>;
export type GuideData = z.output<typeof createGuideSchema>;
export type AdminGuideData = z.output<typeof createAdminGuideSchema>;
export type UpdateGuideData = z.output<typeof updateGuideSchema>;
