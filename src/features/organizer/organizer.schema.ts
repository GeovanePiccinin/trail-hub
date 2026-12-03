import { z } from "zod";

const optionalText = z
  .string()
  .trim()
  .max(500)
  .nullable()
  .optional()
  .transform((value) => value || null);

const whatsapp = z
  .string()
  .trim()
  .max(500)
  .nullable()
  .optional()
  .transform((value) => {
    if (!value) return null;
    return value.replace(/[\s()-]/g, "");
  })
  .refine(
    (value) => value === null || /^\+[1-9]\d{7,14}$/.test(value),
    "Informe um número internacional válido.",
  );

function isUrl(value: string | null, instagram: boolean): boolean {
  if (value === null) return true;
  try {
    const url = new URL(value);
    if (url.username || url.password) return false;
    if (instagram) {
      return (
        url.protocol === "https:" &&
        ["instagram.com", "www.instagram.com"].includes(url.hostname) &&
        url.pathname.split("/").filter(Boolean).length === 1
      );
    }
    return url.protocol === "https:" || url.protocol === "http:";
  } catch {
    return false;
  }
}

const fields = {
  name: z
    .string()
    .trim()
    .min(2, "Informe um nome com pelo menos 2 caracteres.")
    .max(100),
  description: optionalText,
  whatsapp,
  instagramUrl: optionalText.refine(
    (value) => isUrl(value, true),
    "Informe uma URL válida de perfil do Instagram.",
  ),
  websiteUrl: optionalText.refine(
    (value) => isUrl(value, false),
    "Informe uma URL de site válida.",
  ),
};

export function hasValidOrganizerContact(data: {
  whatsapp: string | null;
  instagramUrl: string | null;
  websiteUrl: string | null;
}): boolean {
  return [
    fields.whatsapp.safeParse(data.whatsapp),
    fields.instagramUrl.safeParse(data.instagramUrl),
    fields.websiteUrl.safeParse(data.websiteUrl),
  ].some((result) => result.success && result.data !== null);
}

export const createOrganizerSchema = z.object(fields).strict();
export const updateOrganizerSchema = z
  .object({ id: z.string().min(1), ...fields })
  .strict();
export const organizerIdSchema = z.object({ id: z.string().min(1) }).strict();
export type OrganizerInput = z.input<typeof createOrganizerSchema>;
export type OrganizerData = z.output<typeof createOrganizerSchema>;
export type UpdateOrganizerData = z.output<typeof updateOrganizerSchema>;
