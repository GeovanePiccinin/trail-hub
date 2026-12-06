import type { Role } from "@/generated/prisma/enums";
import { requireRole } from "@/lib/auth/authorization";
import { DomainError } from "@/lib/errors/domain-error";
import { getPresetPalette } from "./site-appearance.palette";
import {
  paletteTokensSchema,
  type CreateCustomPaletteData,
  type CustomPalette,
  type SitePaletteSelection,
} from "./site-appearance.schema";
import * as repository from "./site-appearance.repository";

type Actor = { id: string; role: Role };

export type ActiveSitePalette = {
  selection: SitePaletteSelection;
  name: string;
  tokens: ReturnType<typeof paletteTokensSchema.parse> | null;
};

export async function getActivePalette(): Promise<ActiveSitePalette> {
  const selection = await repository.getActiveSelection();
  if (selection.kind === "preset") {
    const preset = getPresetPalette(selection.palette);
    return { selection, name: preset.label, tokens: preset.tokens };
  }

  const custom = await repository.getCustomPalette(selection.paletteId);
  if (!custom) throw new DomainError("Paleta personalizada não encontrada.");
  return {
    selection,
    name: custom.name,
    tokens: paletteTokensSchema.parse(custom.tokens),
  };
}

export async function listCustomPalettes(): Promise<CustomPalette[]> {
  const palettes = await repository.listCustomPalettes();
  return palettes.map((palette) => ({
    id: palette.id,
    name: palette.name,
    tokens: paletteTokensSchema.parse(palette.tokens),
  }));
}

export async function saveSelection(
  actor: Actor,
  selection: SitePaletteSelection,
): Promise<void> {
  requireRole(actor, "ADMIN");
  await repository.saveSelection(actor.id, selection);
}

export async function createCustomPalette(
  actor: Actor,
  data: CreateCustomPaletteData,
): Promise<CustomPalette> {
  requireRole(actor, "ADMIN");
  const palette = await repository.createCustomPalette(actor.id, data);
  return {
    id: palette.id,
    name: palette.name,
    tokens: paletteTokensSchema.parse(palette.tokens),
  };
}
