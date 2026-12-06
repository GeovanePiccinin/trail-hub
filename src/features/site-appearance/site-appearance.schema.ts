import { z } from "zod";

export const sitePaletteSchema = z.enum(["CURRENT", "RUST", "BLUE", "OLIVE"]);

const colorSchema = z
  .string()
  .regex(/^#[\da-fA-F]{6}$/, "Use uma cor hexadecimal no formato #RRGGBB.");

export const paletteTokensSchema = z
  .object({
    background: colorSchema,
    foreground: colorSchema,
    surface: colorSchema,
    surfaceForeground: colorSchema,
    heading: colorSchema,
    primary: colorSchema,
    primaryForeground: colorSchema,
    secondary: colorSchema,
    secondaryForeground: colorSchema,
    accent: colorSchema,
    accentForeground: colorSchema,
    muted: colorSchema,
    mutedForeground: colorSchema,
    border: colorSchema,
    ring: colorSchema,
  })
  .strict();

export const sitePaletteSelectionSchema = z.discriminatedUnion("kind", [
  z.object({ kind: z.literal("preset"), palette: sitePaletteSchema }).strict(),
  z
    .object({ kind: z.literal("custom"), paletteId: z.string().min(1) })
    .strict(),
]);

export const createCustomPaletteSchema = z
  .object({
    name: z.string().trim().min(2).max(60),
    tokens: paletteTokensSchema,
  })
  .strict();

export type SitePalette = z.infer<typeof sitePaletteSchema>;
export type PaletteTokens = z.infer<typeof paletteTokensSchema>;
export type SitePaletteSelection = z.infer<typeof sitePaletteSelectionSchema>;
export type CreateCustomPaletteData = z.infer<typeof createCustomPaletteSchema>;
export type CustomPalette = {
  id: string;
  name: string;
  tokens: PaletteTokens;
};
