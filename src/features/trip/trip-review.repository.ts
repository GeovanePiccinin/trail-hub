import type { Prisma } from "@/generated/prisma/client";
import type { Role } from "@/generated/prisma/enums";
import {
  lockActorScope,
  ownerWhere,
  shareActorScope,
} from "@/features/itinerary/itinerary.repository";
import { writeAuditLog } from "@/lib/audit/audit-log";
import { prisma } from "@/lib/db/prisma";
import { DomainError } from "@/lib/errors/domain-error";

type Actor = { id: string; role: Role };

type Current = {
  reviewStatus: "NOT_SUBMITTED" | "PENDING" | "APPROVED" | "REJECTED";
  publicationStatus: "DRAFT" | "PUBLISHED" | "UNPUBLISHED";
  startDate: Date | null;
};

async function transition(
  actor: Actor,
  id: string,
  apply: (current: Current) => Prisma.TripUpdateInput,
): Promise<void> {
  await prisma.$transaction(async (tx) => {
    const scope = await lockActorScope(tx, actor);
    await tx.$queryRaw`SELECT "id" FROM "trips" WHERE "id" = ${id} FOR UPDATE`;
    const trip = await tx.trip.findFirst({
      where: { id, itinerary: ownerWhere(scope) },
      select: { reviewStatus: true, publicationStatus: true, startDate: true },
    });
    if (!trip) throw new DomainError("Passeio não encontrado.");

    await tx.trip.update({ where: { id }, data: apply(trip) });
    await writeAuditLog(
      { actorId: actor.id, action: "update", entity: "Trip", entityId: id },
      tx,
    );
  });
}

function requireStartDate(current: Current): void {
  if (!current.startDate) {
    throw new DomainError("Informe a data de início do passeio.");
  }
}

function reviewed(actor: Actor) {
  return {
    reviewedBy: { connect: { id: actor.id } },
    reviewedAt: new Date(),
  };
}

export function submitTrip(actor: Actor, id: string) {
  return transition(actor, id, (current) => {
    if (
      current.reviewStatus !== "NOT_SUBMITTED" &&
      current.reviewStatus !== "REJECTED"
    ) {
      throw new DomainError("Este passeio não pode ser enviado para revisão.");
    }
    requireStartDate(current);
    return { reviewStatus: "PENDING", rejectionReason: null };
  });
}

export function approveTrip(actor: Actor, id: string) {
  return transition(actor, id, (current) => {
    if (current.reviewStatus !== "PENDING") {
      throw new DomainError("O passeio não está aguardando revisão.");
    }
    return {
      reviewStatus: "APPROVED",
      rejectionReason: null,
      ...reviewed(actor),
    };
  });
}

export function rejectTrip(actor: Actor, id: string, reason: string) {
  return transition(actor, id, (current) => {
    if (current.reviewStatus !== "PENDING") {
      throw new DomainError("O passeio não está aguardando revisão.");
    }
    return {
      reviewStatus: "REJECTED",
      rejectionReason: reason,
      ...reviewed(actor),
    };
  });
}

// O admin pode publicar sem revisão prévia; a publicação registra a aprovação.
export function publishTrip(actor: Actor, id: string) {
  return transition(actor, id, (current) => {
    if (current.publicationStatus === "PUBLISHED") {
      throw new DomainError("O passeio já está publicado.");
    }
    requireStartDate(current);
    return {
      publicationStatus: "PUBLISHED",
      reviewStatus: "APPROVED",
      rejectionReason: null,
      ...reviewed(actor),
    };
  });
}

export function unpublishTrip(actor: Actor, id: string) {
  return transition(actor, id, (current) => {
    if (current.publicationStatus !== "PUBLISHED") {
      throw new DomainError("O passeio não está publicado.");
    }
    return { publicationStatus: "UNPUBLISHED" };
  });
}

// ADMIN: passeios aguardando revisão. ORGANIZER: passeios recusados.
export async function countAttention(actor: Actor): Promise<number> {
  return prisma.$transaction(async (tx) => {
    const scope = await shareActorScope(tx, actor);
    return tx.trip.count({
      where: {
        reviewStatus: actor.role === "ADMIN" ? "PENDING" : "REJECTED",
        itinerary: ownerWhere(scope),
      },
    });
  });
}
