import { z } from "zod";
import { tagList } from "@/lib/tag-list";
import { structuredContentSchema } from "@/lib/structured-content";
import {
  createAdminItinerarySchema,
  createItinerarySchema,
  itineraryFormSchema,
} from "@/features/itinerary/itinerary.schema";

const id = z.string().trim().min(1);

const optionalText = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .nullish()
    .transform((value) => value || null);

const optionalDate = z
  .string()
  .trim()
  .nullish()
  .transform((value, context) => {
    if (!value) return null;
    const date = new Date(`${value}T00:00:00.000Z`);
    if (
      !/^\d{4}-\d{2}-\d{2}$/.test(value) ||
      Number.isNaN(date.getTime()) ||
      date.toISOString().slice(0, 10) !== value
    ) {
      context.addIssue({ code: "custom", message: "Informe uma data válida." });
      return z.NEVER;
    }
    return date;
  });

// Horário local de Brasília (UTC-3, sem horário de verão), no formato AAAA-MM-DDTHH:mm.
const optionalDateTime = z
  .string()
  .trim()
  .nullish()
  .transform((value, context) => {
    if (!value) return null;
    const date = new Date(`${value}:00-03:00`);
    if (
      !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(value) ||
      Number.isNaN(date.getTime())
    ) {
      context.addIssue({
        code: "custom",
        message: "Informe uma data e hora válidas.",
      });
      return z.NEVER;
    }
    return date;
  });

const stopSchema = z.object({
  type: z.enum(["BOARDING", "DROPOFF", "STOP"]),
  name: z.string().trim().min(1, "Informe o local.").max(200),
  time: z
    .string()
    .trim()
    .nullish()
    .transform((value, context) => {
      if (!value) return null;
      if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(value)) {
        context.addIssue({ code: "custom", message: "Informe um horário." });
        return z.NEVER;
      }
      return value;
    }),
  notes: optionalText(500),
});

const basePrice = z
  .union([z.string().trim(), z.number()])
  .nullish()
  .transform((value, context) => {
    if (value == null || value === "") return null;
    const parsed =
      typeof value === "number" ? value : Number(value.replace(",", "."));
    if (
      !Number.isFinite(parsed) ||
      parsed < 0 ||
      parsed > 9999999999.99 ||
      Number(parsed.toFixed(2)) !== parsed
    ) {
      context.addIssue({
        code: "custom",
        message: "Informe um valor não negativo com até duas casas decimais.",
      });
      return z.NEVER;
    }
    return parsed;
  });

const remainingSpots = z
  .union([z.string().trim(), z.number()])
  .nullish()
  .transform((value, context) => {
    if (value == null || value === "") return null;
    const parsed = typeof value === "number" ? value : Number(value);
    if (!Number.isInteger(parsed) || parsed < 0 || parsed > 100000) {
      context.addIssue({
        code: "custom",
        message: "Informe um número inteiro não negativo.",
      });
      return z.NEVER;
    }
    return parsed;
  });

const tripFields = {
  startDate: optionalDate,
  endDate: optionalDate,
  departureAt: optionalDateTime,
  returnAt: optionalDateTime,
  stops: z.array(stopSchema).max(30).default([]),
  guideIds: z
    .array(id)
    .max(20)
    .default([])
    .transform((ids) => [...new Set(ids)]),
  format: z
    .enum(["DAY_TRIP", "MULTI_DAY", ""])
    .nullish()
    .transform((value) => value || null),
  basePrice,
  priceDetails: optionalText(5000),
  paymentConditions: tagList(),
  includedItems: tagList(),
  excludedItems: tagList(),
  includedDetails: structuredContentSchema,
  excludedDetails: structuredContentSchema,
  warnings: optionalText(5000),
  logisticsDetails: optionalText(5000),
  availabilityStatus: z
    .enum(["UNKNOWN", "AVAILABLE", "LAST_SPOTS", "SOLD_OUT"])
    .default("UNKNOWN"),
  remainingSpots,
};

function validateDates(
  data: {
    startDate: Date | null;
    endDate: Date | null;
    departureAt: Date | null;
    returnAt: Date | null;
  },
  context: z.RefinementCtx,
): void {
  if (data.departureAt && data.returnAt && data.returnAt < data.departureAt) {
    context.addIssue({
      code: "custom",
      path: ["returnAt"],
      message: "O retorno deve ser posterior à saída.",
    });
  }
  if (data.endDate && !data.startDate) {
    context.addIssue({
      code: "custom",
      path: ["startDate"],
      message: "Informe a data de início.",
    });
  } else if (data.startDate && data.endDate && data.endDate < data.startDate) {
    context.addIssue({
      code: "custom",
      path: ["endDate"],
      message: "A data final deve ser igual ou posterior à inicial.",
    });
  }
}

function requireItineraryChoice(
  data: { itineraryId?: string; newItinerary?: unknown },
  context: z.RefinementCtx,
): void {
  if ((data.itineraryId === undefined) === (data.newItinerary === undefined)) {
    context.addIssue({
      code: "custom",
      path: ["itineraryId"],
      message: "Selecione um roteiro existente ou cadastre um novo.",
    });
  }
}

const createShape = z.object({ ...tripFields, itineraryId: id.optional() });

export const createTripSchema = createShape
  .extend({ newItinerary: createItinerarySchema.optional() })
  .strict()
  .superRefine((data, context) => {
    validateDates(data, context);
    requireItineraryChoice(data, context);
  });
export const createAdminTripSchema = createShape
  .extend({ newItinerary: createAdminItinerarySchema.optional() })
  .strict()
  .superRefine((data, context) => {
    validateDates(data, context);
    requireItineraryChoice(data, context);
  });
export const updateTripSchema = z
  .object({ id, ...tripFields })
  .strict()
  .superRefine(validateDates);
export const tripIdSchema = z.object({ id }).strict();

const formExistingSchema = z
  .object({ ...tripFields, itineraryId: id })
  .superRefine(validateDates);
const formNewSchema = z
  .object({ ...tripFields, newItinerary: itineraryFormSchema })
  .superRefine(validateDates);
const formEditSchema = z.object(tripFields).superRefine(validateDates);
export const tripFormSchemas = {
  edit: formEditSchema,
  existing: formExistingSchema,
  new: formNewSchema,
};
export const tripFormShape = z.object({
  ...tripFields,
  itineraryId: z.string().optional(),
  newItinerary: itineraryFormSchema.optional(),
});

export type TripFormInput = z.input<typeof tripFormShape>;
export type TripFormData = z.output<typeof tripFormShape>;

export type CreateTripData = z.output<typeof createTripSchema>;
export type CreateAdminTripData = z.output<typeof createAdminTripSchema>;
export type UpdateTripData = z.output<typeof updateTripSchema>;
