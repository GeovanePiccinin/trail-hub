"use server";

import { requireAuthenticatedActor } from "@/lib/auth/get-authenticated-user";
import { runServerAction } from "@/lib/observability/server-action";
import { tripListQuerySchema } from "./trip.query";
import * as service from "./trip.service";
import {
  createAdminTripSchema,
  createTripSchema,
  tripIdSchema,
  updateTripSchema,
} from "./trip.schema";

export async function getTrips(input: unknown) {
  return runServerAction("trip.list", async () =>
    service.list(
      await requireAuthenticatedActor(),
      tripListQuerySchema.parse(input),
    ),
  );
}

export async function getTrip(input: unknown) {
  return runServerAction("trip.detail", async () =>
    service.detail(
      await requireAuthenticatedActor(),
      tripIdSchema.parse(input).id,
    ),
  );
}

export async function getTripItineraryOptions() {
  return runServerAction("trip.itinerary-options", async () =>
    service.itineraryOptions(await requireAuthenticatedActor()),
  );
}

export async function getTripSuggestions() {
  return runServerAction("trip.suggestions", async () =>
    service.suggestions(await requireAuthenticatedActor()),
  );
}

export async function createTripAction(input: unknown) {
  return runServerAction("trip.create", async () => {
    const actor = await requireAuthenticatedActor();
    const data =
      actor.role === "ADMIN"
        ? createAdminTripSchema.parse(input)
        : createTripSchema.parse(input);
    return service.create(actor, data);
  });
}

export async function updateTripAction(input: unknown) {
  return runServerAction("trip.update", async () =>
    service.update(
      await requireAuthenticatedActor(),
      updateTripSchema.parse(input),
    ),
  );
}
