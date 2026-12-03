"use server";

import { requireAuthenticatedActor } from "@/lib/auth/get-authenticated-user";
import { runServerAction } from "@/lib/observability/server-action";
import { guideListQuerySchema } from "./guide.query";
import * as service from "./guide.service";
import {
  createAdminGuideSchema,
  createGuideSchema,
  guideIdSchema,
  updateGuideSchema,
} from "./guide.schema";

export async function getGuides(input: unknown) {
  return runServerAction("guide.list", async () =>
    service.list(
      await requireAuthenticatedActor(),
      guideListQuerySchema.parse(input),
    ),
  );
}

export async function getGuide(input: unknown) {
  return runServerAction("guide.detail", async () =>
    service.detail(
      await requireAuthenticatedActor(),
      guideIdSchema.parse(input).id,
    ),
  );
}

export async function getGuideOptions() {
  return runServerAction("guide.options", async () =>
    service.options(await requireAuthenticatedActor()),
  );
}

export async function createGuideAction(input: unknown) {
  return runServerAction("guide.create", async () => {
    const actor = await requireAuthenticatedActor();
    const data =
      actor.role === "ADMIN"
        ? createAdminGuideSchema.parse(input)
        : createGuideSchema.parse(input);
    return service.create(actor, data);
  });
}

export async function updateGuideAction(input: unknown) {
  return runServerAction("guide.update", async () =>
    service.update(
      await requireAuthenticatedActor(),
      updateGuideSchema.parse(input),
    ),
  );
}
