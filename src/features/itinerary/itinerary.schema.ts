import { z } from "zod";
import { tagList } from "@/lib/tag-list";
import { structuredContentSchema } from "@/lib/structured-content";

const id = z.string().trim().min(1);

const optionalText = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .nullish()
    .transform((value) => value || null);

function nonnegativeNumberInput(integer: boolean, max: number) {
  return z
    .union([z.string().trim(), z.number()])
    .nullish()
    .transform((value, context) => {
      if (value == null || value === "") return null;

      const parsed =
        typeof value === "number" ? value : Number(value.replace(",", "."));
      if (
        !Number.isFinite(parsed) ||
        parsed < 0 ||
        parsed > max ||
        (integer && !Number.isInteger(parsed)) ||
        (!integer && Number(parsed.toFixed(2)) !== parsed)
      ) {
        context.addIssue({
          code: "custom",
          message: integer
            ? "Informe um número inteiro não negativo."
            : "Informe um número não negativo com até duas casas decimais.",
        });
        return z.NEVER;
      }

      return parsed;
    });
}

const additionalDestinations = z
  .union([z.array(z.string()), z.string()])
  .default([])
  .transform((value) =>
    (Array.isArray(value) ? value : value.split(/\r?\n/))
      .map((destination) => destination.trim())
      .filter(Boolean),
  )
  .pipe(z.array(z.string().max(120)).max(30));

const fields = {
  title: z.string().trim().min(1, "Informe o título.").max(200),
  description: optionalText(5000),
  descriptionBlocks: structuredContentSchema,
  itinerarySteps: structuredContentSchema,
  packingChecklist: structuredContentSchema,
  mainDestination: optionalText(200),
  additionalDestinations,
  attractions: tagList(),
  activityType: optionalText(120),
  difficulty: z
    .enum(["UNCLASSIFIED", "EASY", "MODERATE", "HARD"])
    .default("UNCLASSIFIED"),
  difficultyOriginal: optionalText(120),
  distanceKm: nonnegativeNumberInput(false, 999999.99),
  elevationGainM: nonnegativeNumberInput(true, 2147483647),
};

export const createItinerarySchema = z.object(fields).strict();
export const itineraryFormSchema = createItinerarySchema
  .extend({ organizerId: z.string().optional() })
  .strict();
export const createAdminItinerarySchema = createItinerarySchema
  .extend({ organizerId: id })
  .strict();
export const updateItinerarySchema = createItinerarySchema
  .extend({ id })
  .strict();
export const itineraryIdSchema = z.object({ id }).strict();

export type ItineraryInput = z.input<typeof createItinerarySchema>;
export type ItineraryData = z.output<typeof createItinerarySchema>;
export type ItineraryFormInput = z.input<typeof itineraryFormSchema>;
export type ItineraryFormData = z.output<typeof itineraryFormSchema>;
export type AdminItineraryData = z.output<typeof createAdminItinerarySchema>;
export type UpdateItineraryData = z.output<typeof updateItinerarySchema>;
