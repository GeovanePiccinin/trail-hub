"use server";

import { z } from "zod";
import { requireAuthenticatedActor } from "@/lib/auth/get-authenticated-user";
import { runServerAction } from "@/lib/observability/server-action";
import * as service from "./trip-image.service";

const id = z.string().min(1).max(64);
const idSchema = z.object({ id }).strict();
const tripSchema = z.object({ tripId: id }).strict();
const altSchema = z
  .object({
    id,
    alt: z
      .string()
      .trim()
      .max(160)
      .transform((value) => value || null),
  })
  .strict();

export async function getTripImagesAction(input: unknown) {
  return runServerAction("trip-image.list", async () =>
    service.list(
      await requireAuthenticatedActor(),
      tripSchema.parse(input).tripId,
    ),
  );
}

export async function deleteTripImageAction(input: unknown) {
  return runServerAction("trip-image.delete", async () =>
    service.remove(await requireAuthenticatedActor(), idSchema.parse(input).id),
  );
}

export async function setTripImageCoverAction(input: unknown) {
  return runServerAction("trip-image.cover", async () =>
    service.cover(await requireAuthenticatedActor(), idSchema.parse(input).id),
  );
}

export async function updateTripImageAltAction(input: unknown) {
  return runServerAction("trip-image.alt", async () => {
    const data = altSchema.parse(input);
    return service.alt(await requireAuthenticatedActor(), data.id, data.alt);
  });
}
