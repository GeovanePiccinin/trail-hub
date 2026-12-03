import type { Role } from "@/generated/prisma/enums";
import { AuthorizationError } from "@/lib/auth/authorization";
import { normalizeTags } from "@/lib/tag-list";
import type { TripListQuery, TripSuggestions } from "./trip.query";
import { loadTripCatalog } from "./trip-catalog";
import type {
  CreateAdminTripData,
  CreateTripData,
  UpdateTripData,
} from "./trip.schema";
import * as repository from "./trip.repository";

type Actor = { id: string; role: Role };

function requireSupportedRole(actor: Actor): void {
  if (actor.role !== "ADMIN" && actor.role !== "ORGANIZER") {
    throw new AuthorizationError();
  }
}

export async function list(actor: Actor, query: TripListQuery) {
  requireSupportedRole(actor);
  return repository.listTrips(actor, query);
}

export async function detail(actor: Actor, id: string) {
  requireSupportedRole(actor);
  return repository.getTrip(actor, id);
}

export async function itineraryOptions(actor: Actor) {
  requireSupportedRole(actor);
  return repository.listItineraryOptions(actor);
}

export async function suggestions(actor: Actor): Promise<TripSuggestions> {
  requireSupportedRole(actor);
  const [catalog, used] = await Promise.all([
    loadTripCatalog(),
    repository.listUsedItems(actor),
  ]);
  return {
    includedItems: normalizeTags([
      ...catalog.includedItems,
      ...used.includedItems,
    ]),
    excludedItems: normalizeTags([
      ...catalog.excludedItems,
      ...used.excludedItems,
    ]),
    paymentConditions: normalizeTags([
      ...catalog.paymentConditions,
      ...used.paymentConditions,
    ]),
    stops: normalizeTags([...catalog.stops, ...used.stops]),
  };
}

export async function create(
  actor: Actor,
  data: CreateTripData | CreateAdminTripData,
) {
  requireSupportedRole(actor);
  return repository.createTrip(actor, data);
}

export async function update(actor: Actor, data: UpdateTripData) {
  requireSupportedRole(actor);
  return repository.updateTrip(actor, data);
}
