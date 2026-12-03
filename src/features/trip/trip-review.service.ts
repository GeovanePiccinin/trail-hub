import type { Role } from "@/generated/prisma/enums";
import { AuthorizationError } from "@/lib/auth/authorization";
import { DEFAULT_REJECTION_REASON } from "./trip.query";
import * as repository from "./trip-review.repository";

type Actor = { id: string; role: Role };

function requireSupportedRole(actor: Actor): void {
  if (actor.role !== "ADMIN" && actor.role !== "ORGANIZER") {
    throw new AuthorizationError();
  }
}

function requireAdmin(actor: Actor): void {
  if (actor.role !== "ADMIN") throw new AuthorizationError();
}

export async function submit(actor: Actor, id: string) {
  requireSupportedRole(actor);
  return repository.submitTrip(actor, id);
}

export async function approve(actor: Actor, id: string) {
  requireAdmin(actor);
  return repository.approveTrip(actor, id);
}

export async function reject(actor: Actor, id: string, reason: string) {
  requireAdmin(actor);
  return repository.rejectTrip(actor, id, reason || DEFAULT_REJECTION_REASON);
}

export async function publish(actor: Actor, id: string) {
  requireAdmin(actor);
  return repository.publishTrip(actor, id);
}

export async function unpublish(actor: Actor, id: string) {
  requireAdmin(actor);
  return repository.unpublishTrip(actor, id);
}

export async function attentionCount(actor: Actor) {
  requireSupportedRole(actor);
  return repository.countAttention(actor);
}
