import { requireRole } from "@/lib/auth/authorization";
import { DomainError } from "@/lib/errors/domain-error";
import type { Role } from "@/generated/prisma/enums";
import type { OrganizerItem, OrganizerListQuery } from "./organizer.query";
import type { OrganizerData, UpdateOrganizerData } from "./organizer.schema";
import { hasValidOrganizerContact } from "./organizer.schema";
import * as repository from "./organizer.repository";

type Actor = { id: string; role: Role };

export function createOrganizerSlug(name: string): string {
  return (
    name
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "") || "organizador"
  );
}

function requireContact(
  data: Pick<OrganizerData, "whatsapp" | "instagramUrl" | "websiteUrl">,
): void {
  if (!hasValidOrganizerContact(data)) {
    throw new DomainError(
      "Um organizador ativo precisa de pelo menos um canal de contato válido.",
    );
  }
}

export async function list(actor: Actor, query: OrganizerListQuery) {
  requireRole(actor, "ADMIN");
  return repository.listOrganizers(query);
}
export async function detail(actor: Actor, id: string) {
  requireRole(actor, "ADMIN");
  return repository.getOrganizer(id);
}
export async function create(actor: Actor, data: OrganizerData) {
  requireRole(actor, "ADMIN");
  return repository.createOrganizer(
    actor.id,
    data,
    createOrganizerSlug(data.name),
  );
}
export async function update(
  actor: Actor,
  { id, ...data }: UpdateOrganizerData,
) {
  requireRole(actor, "ADMIN");
  return repository.updateOrganizer(actor.id, id, data, (current) => {
    if (current.isActive) requireContact(data);
  });
}
export async function setActive(actor: Actor, id: string, active: boolean) {
  requireRole(actor, "ADMIN");
  return repository.setOrganizerActive(
    actor.id,
    id,
    active,
    (current: OrganizerItem) => {
      if (active) requireContact(current);
    },
  );
}
