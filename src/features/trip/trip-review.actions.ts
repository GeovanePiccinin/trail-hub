"use server";

import { z } from "zod";
import { requireAuthenticatedActor } from "@/lib/auth/get-authenticated-user";
import { runServerAction } from "@/lib/observability/server-action";
import { tripIdSchema } from "./trip.schema";
import * as service from "./trip-review.service";

const rejectSchema = tripIdSchema.extend({
  reason: z.string().trim().max(500).default(""),
});

export async function submitTripAction(input: unknown) {
  return runServerAction("trip.submit", async () =>
    service.submit(
      await requireAuthenticatedActor(),
      tripIdSchema.parse(input).id,
    ),
  );
}

export async function approveTripAction(input: unknown) {
  return runServerAction("trip.approve", async () =>
    service.approve(
      await requireAuthenticatedActor(),
      tripIdSchema.parse(input).id,
    ),
  );
}

export async function rejectTripAction(input: unknown) {
  return runServerAction("trip.reject", async () => {
    const data = rejectSchema.parse(input);
    return service.reject(
      await requireAuthenticatedActor(),
      data.id,
      data.reason,
    );
  });
}

export async function publishTripAction(input: unknown) {
  return runServerAction("trip.publish", async () =>
    service.publish(
      await requireAuthenticatedActor(),
      tripIdSchema.parse(input).id,
    ),
  );
}

export async function unpublishTripAction(input: unknown) {
  return runServerAction("trip.unpublish", async () =>
    service.unpublish(
      await requireAuthenticatedActor(),
      tripIdSchema.parse(input).id,
    ),
  );
}

export async function getAttentionCountAction() {
  return runServerAction("trip.attention-count", async () =>
    service.attentionCount(await requireAuthenticatedActor()),
  );
}
