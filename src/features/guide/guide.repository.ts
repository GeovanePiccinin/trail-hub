import { randomUUID } from "node:crypto";
import type { Prisma } from "@/generated/prisma/client";
import type { Role } from "@/generated/prisma/enums";
import { AuthorizationError } from "@/lib/auth/authorization";
import { writeAuditLog } from "@/lib/audit/audit-log";
import { prisma } from "@/lib/db/prisma";
import { DomainError } from "@/lib/errors/domain-error";
import {
  lockActorScope,
  shareActorScope,
} from "@/features/itinerary/itinerary.repository";
import type {
  GuideItem,
  GuideListQuery,
  GuideListResult,
  GuideOption,
} from "./guide.query";
import type {
  AdminGuideData,
  GuideData,
  UpdateGuideData,
} from "./guide.schema";

type Actor = { id: string; role: Role };

const select = {
  id: true,
  organizerId: true,
  name: true,
  email: true,
  cadastur: true,
  createdAt: true,
  updatedAt: true,
  organizer: { select: { id: true, name: true } },
} satisfies Prisma.GuideSelect;

function ownerWhere(scope: {
  role: Role;
  organizerId: string | null;
}): Prisma.GuideWhereInput {
  return scope.role === "ADMIN" ? {} : { organizerId: scope.organizerId! };
}

export async function listGuides(
  actor: Actor,
  query: GuideListQuery,
): Promise<GuideListResult> {
  return prisma.$transaction(async (tx) => {
    const scope = await shareActorScope(tx, actor);
    const where: Prisma.GuideWhereInput = {
      ...ownerWhere(scope),
      ...(query.search
        ? { name: { contains: query.search, mode: "insensitive" } }
        : {}),
    };
    const [items, total] = await Promise.all([
      tx.guide.findMany({
        where,
        orderBy: { [query.sortBy]: query.sortDirection },
        skip: (query.page - 1) * query.pageSize,
        take: query.pageSize,
        select,
      }),
      tx.guide.count({ where }),
    ]);
    return {
      items,
      total,
      page: query.page,
      pageSize: query.pageSize,
      pageCount: Math.ceil(total / query.pageSize),
    };
  });
}

export async function getGuide(actor: Actor, id: string): Promise<GuideItem> {
  return prisma.$transaction(async (tx) => {
    const scope = await shareActorScope(tx, actor);
    const record = await tx.guide.findFirst({
      where: { id, ...ownerWhere(scope) },
      select,
    });
    if (!record) throw new DomainError("Guia não encontrado.");
    return record;
  });
}

export async function listGuideOptions(actor: Actor): Promise<GuideOption[]> {
  return prisma.$transaction(async (tx) => {
    const scope = await shareActorScope(tx, actor);
    return tx.guide.findMany({
      where: ownerWhere(scope),
      orderBy: { name: "asc" },
      select: { id: true, name: true, organizerId: true },
    });
  });
}

export async function createGuide(
  actor: Actor,
  data: GuideData | AdminGuideData,
): Promise<string> {
  return prisma.$transaction(async (tx) => {
    const scope = await lockActorScope(tx, actor);
    const requested = "organizerId" in data ? data.organizerId : undefined;
    let organizerId: string;
    if (scope.role === "ADMIN") {
      if (!requested) throw new DomainError("Selecione uma organização.");
      const organizer = await tx.organizer.findUnique({
        where: { id: requested },
        select: { id: true },
      });
      if (!organizer) throw new DomainError("Organizador não encontrado.");
      organizerId = organizer.id;
    } else {
      if (requested) throw new AuthorizationError();
      organizerId = scope.organizerId;
    }

    const id = randomUUID();
    await tx.guide.create({
      data: {
        id,
        organizerId,
        name: data.name,
        email: data.email,
        cadastur: data.cadastur,
      },
    });
    await writeAuditLog(
      { actorId: actor.id, action: "create", entity: "Guide", entityId: id },
      tx,
    );
    return id;
  });
}

export async function updateGuide(
  actor: Actor,
  input: UpdateGuideData,
): Promise<void> {
  const { id, ...data } = input;
  await prisma.$transaction(async (tx) => {
    const scope = await lockActorScope(tx, actor);
    await tx.$queryRaw`SELECT "id" FROM "guides" WHERE "id" = ${id} FOR UPDATE`;
    const guide = await tx.guide.findFirst({
      where: { id, ...ownerWhere(scope) },
      select: { id: true },
    });
    if (!guide) throw new DomainError("Guia não encontrado.");

    await tx.guide.update({
      where: { id },
      data: { name: data.name, email: data.email, cadastur: data.cadastur },
    });
    await writeAuditLog(
      { actorId: actor.id, action: "update", entity: "Guide", entityId: id },
      tx,
    );
  });
}
