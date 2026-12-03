"use server";

import { requireAuthenticatedActor } from "@/lib/auth/get-authenticated-user";
import { runServerAction } from "@/lib/observability/server-action";
import { itineraryListQuerySchema } from "./itinerary.query";
import * as service from "./itinerary.service";
import {
  createAdminItinerarySchema,
  createItinerarySchema,
  itineraryIdSchema,
  updateItinerarySchema,
} from "./itinerary.schema";

export async function getItineraries(input: unknown) {
  return runServerAction("itinerary.list", async () =>
    service.list(
      await requireAuthenticatedActor(),
      itineraryListQuerySchema.parse(input),
    ),
  );
}

export async function getItinerary(input: unknown) {
  return runServerAction("itinerary.detail", async () =>
    service.detail(
      await requireAuthenticatedActor(),
      itineraryIdSchema.parse(input).id,
    ),
  );
}

export async function getItineraryOrganizerOptions() {
  return runServerAction("itinerary.organizer-options", async () =>
    service.organizerOptions(await requireAuthenticatedActor()),
  );
}

export async function createItineraryAction(input: unknown) {
  return runServerAction("itinerary.create", async () => {
    const actor = await requireAuthenticatedActor();
    const data =
      actor.role === "ADMIN"
        ? createAdminItinerarySchema.parse(input)
        : createItinerarySchema.parse(input);
    return service.create(actor, data);
  });
}

export async function updateItineraryAction(input: unknown) {
  return runServerAction("itinerary.update", async () =>
    service.update(
      await requireAuthenticatedActor(),
      updateItinerarySchema.parse(input),
    ),
  );
}
