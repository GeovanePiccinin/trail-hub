import type { Role } from "@/generated/prisma/enums";
import { AuthorizationError } from "@/lib/auth/authorization";
import * as repository from "./trip-image.repository";

type Actor = { id: string; role: Role };

function requireSupportedRole(actor: Actor): void {
  if (actor.role !== "ADMIN" && actor.role !== "ORGANIZER") {
    throw new AuthorizationError();
  }
}

export async function list(actor: Actor, tripId: string) {
  requireSupportedRole(actor);
  return repository.listImages(actor, tripId);
}

export async function upload(
  actor: Actor,
  tripId: string,
  data: Buffer,
  alt: string | null,
) {
  requireSupportedRole(actor);
  return repository.addImage(actor, tripId, data, alt);
}

export async function remove(actor: Actor, id: string) {
  requireSupportedRole(actor);
  return repository.removeImage(actor, id);
}

export async function cover(actor: Actor, id: string) {
  requireSupportedRole(actor);
  return repository.setCover(actor, id);
}

export async function alt(actor: Actor, id: string, text: string | null) {
  requireSupportedRole(actor);
  return repository.updateAlt(actor, id, text);
}

export async function file(actor: Actor, id: string) {
  requireSupportedRole(actor);
  return repository.readImage(actor, id);
}
