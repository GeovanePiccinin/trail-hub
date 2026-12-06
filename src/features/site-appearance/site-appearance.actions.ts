"use server";

import { requireAuthenticatedActor } from "@/lib/auth/get-authenticated-user";
import { runServerAction } from "@/lib/observability/server-action";
import {
  createCustomPaletteSchema,
  sitePaletteSelectionSchema,
} from "./site-appearance.schema";
import * as service from "./site-appearance.service";

export async function saveSitePaletteAction(input: unknown): Promise<void> {
  return runServerAction("site-appearance.select", async () =>
    service.saveSelection(
      await requireAuthenticatedActor(),
      sitePaletteSelectionSchema.parse(input),
    ),
  );
}

export async function createSitePaletteAction(input: unknown) {
  return runServerAction("site-appearance.create", async () =>
    service.createCustomPalette(
      await requireAuthenticatedActor(),
      createCustomPaletteSchema.parse(input),
    ),
  );
}
