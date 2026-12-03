"use server";

import { requireAuthenticatedActor } from "@/lib/auth/get-authenticated-user";
import { runServerAction } from "@/lib/observability/server-action";
import * as service from "./organizer.service";
import {
  createOrganizerSchema,
  organizerIdSchema,
  updateOrganizerSchema,
} from "./organizer.schema";
import { organizerListQuerySchema } from "./organizer.query";

export async function getOrganizers(input: unknown) {
  return runServerAction("organizer.list", async () =>
    service.list(
      await requireAuthenticatedActor(),
      organizerListQuerySchema.parse(input),
    ),
  );
}
export async function getOrganizer(input: unknown) {
  return runServerAction("organizer.detail", async () =>
    service.detail(
      await requireAuthenticatedActor(),
      organizerIdSchema.parse(input).id,
    ),
  );
}
export async function createOrganizerAction(input: unknown) {
  return runServerAction("organizer.create", async () =>
    service.create(
      await requireAuthenticatedActor(),
      createOrganizerSchema.parse(input),
    ),
  );
}
export async function updateOrganizerAction(input: unknown) {
  return runServerAction("organizer.update", async () =>
    service.update(
      await requireAuthenticatedActor(),
      updateOrganizerSchema.parse(input),
    ),
  );
}
export async function activateOrganizerAction(input: unknown) {
  return runServerAction("organizer.activate", async () =>
    service.setActive(
      await requireAuthenticatedActor(),
      organizerIdSchema.parse(input).id,
      true,
    ),
  );
}
export async function deactivateOrganizerAction(input: unknown) {
  return runServerAction("organizer.deactivate", async () =>
    service.setActive(
      await requireAuthenticatedActor(),
      organizerIdSchema.parse(input).id,
      false,
    ),
  );
}
