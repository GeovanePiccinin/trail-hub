import type { Role } from "@/generated/prisma/enums";
import { AuthorizationError, requireRole } from "@/lib/auth/authorization";
import type { ItineraryListQuery } from "./itinerary.query";
import type {
  AdminItineraryData,
  ItineraryData,
  UpdateItineraryData,
} from "./itinerary.schema";
import * as repository from "./itinerary.repository";

type Actor = { id: string; role: Role };

function requireSupportedRole(actor: Actor): void {
  if (actor.role !== "ADMIN" && actor.role !== "ORGANIZER") {
    throw new AuthorizationError();
  }
}

export async function list(actor: Actor, query: ItineraryListQuery) {
  requireSupportedRole(actor);
  return repository.listItineraries(actor, query);
}

export async function detail(actor: Actor, id: string) {
  requireSupportedRole(actor);
  return repository.getItinerary(actor, id);
}

export async function organizerOptions(actor: Actor) {
  requireRole(actor, "ADMIN");
  return repository.listOrganizerOptions(actor);
}

export async function create(
  actor: Actor,
  data: ItineraryData | AdminItineraryData,
) {
  requireSupportedRole(actor);
  return repository.createItinerary(actor, data);
}

export async function update(actor: Actor, data: UpdateItineraryData) {
  requireSupportedRole(actor);
  return repository.updateItinerary(actor, data);
}
