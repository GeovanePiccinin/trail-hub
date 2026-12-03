import type { Role } from "@/generated/prisma/enums";
import { AuthorizationError } from "@/lib/auth/authorization";
import type { GuideListQuery } from "./guide.query";
import type {
  AdminGuideData,
  GuideData,
  UpdateGuideData,
} from "./guide.schema";
import * as repository from "./guide.repository";

type Actor = { id: string; role: Role };

function requireSupportedRole(actor: Actor): void {
  if (actor.role !== "ADMIN" && actor.role !== "ORGANIZER") {
    throw new AuthorizationError();
  }
}

export async function list(actor: Actor, query: GuideListQuery) {
  requireSupportedRole(actor);
  return repository.listGuides(actor, query);
}

export async function detail(actor: Actor, id: string) {
  requireSupportedRole(actor);
  return repository.getGuide(actor, id);
}

export async function options(actor: Actor) {
  requireSupportedRole(actor);
  return repository.listGuideOptions(actor);
}

export async function create(actor: Actor, data: GuideData | AdminGuideData) {
  requireSupportedRole(actor);
  return repository.createGuide(actor, data);
}

export async function update(actor: Actor, data: UpdateGuideData) {
  requireSupportedRole(actor);
  return repository.updateGuide(actor, data);
}
