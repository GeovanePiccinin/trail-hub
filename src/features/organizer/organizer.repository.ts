import { randomUUID } from "node:crypto";
import type { Prisma } from "@/generated/prisma/client";
import { prisma } from "@/lib/db/prisma";
import { AuthorizationError } from "@/lib/auth/authorization";
import { DomainError } from "@/lib/errors/domain-error";
import { writeAuditLog } from "@/lib/audit/audit-log";
import type { OrganizerData } from "./organizer.schema";
import type {
  OrganizerItem,
  OrganizerListQuery,
  OrganizerListResult,
} from "./organizer.query";

const select = {
  id: true,
  name: true,
  slug: true,
  isActive: true,
  description: true,
  whatsapp: true,
  instagramUrl: true,
  websiteUrl: true,
  createdAt: true,
  updatedAt: true,
} satisfies Prisma.OrganizerSelect;

async function lockAdmin(
  tx: Prisma.TransactionClient,
  actorId: string,
): Promise<void> {
  await tx.$queryRaw`SELECT "id" FROM "users" WHERE "id" = ${actorId} FOR UPDATE`;
  const user = await tx.user.findUnique({
    where: { id: actorId },
    select: { role: true, isActive: true },
  });
  if (!user?.isActive || user.role !== "ADMIN") throw new AuthorizationError();
}

async function lockOrganizer(
  tx: Prisma.TransactionClient,
  id: string,
): Promise<OrganizerItem> {
  await tx.$queryRaw`SELECT "id" FROM "organizers" WHERE "id" = ${id} FOR UPDATE`;
  const organizer = await tx.organizer.findUnique({ where: { id }, select });
  if (!organizer) throw new DomainError("Organizador não encontrado.");
  return organizer;
}

export async function listOrganizers(
  query: OrganizerListQuery,
): Promise<OrganizerListResult> {
  const where: Prisma.OrganizerWhereInput = {
    ...(query.search
      ? { name: { contains: query.search, mode: "insensitive" } }
      : {}),
    ...(query.status === "all" ? {} : { isActive: query.status === "active" }),
  };
  const [items, total] = await prisma.$transaction([
    prisma.organizer.findMany({
      where,
      orderBy: { [query.sortBy]: query.sortDirection },
      skip: (query.page - 1) * query.pageSize,
      take: query.pageSize,
      select,
    }),
    prisma.organizer.count({ where }),
  ]);
  return {
    items,
    total,
    page: query.page,
    pageSize: query.pageSize,
    pageCount: Math.ceil(total / query.pageSize),
  };
}

export async function getOrganizer(id: string): Promise<OrganizerItem> {
  const result = await prisma.organizer.findUnique({ where: { id }, select });
  if (!result) throw new DomainError("Organizador não encontrado.");
  return result;
}

export async function createOrganizer(
  actorId: string,
  data: OrganizerData,
  baseSlug: string,
): Promise<string> {
  return prisma.$transaction(async (tx) => {
    await lockAdmin(tx, actorId);
    for (let attempt = 1; attempt <= 100; attempt++) {
      const slug = attempt === 1 ? baseSlug : `${baseSlug}-${attempt}`;
      const id = randomUUID();
      const inserted = await tx.organizer.createMany({
        data: [{ id, slug, ...data, isActive: false }],
        skipDuplicates: true,
      });
      if (inserted.count === 1) {
        await writeAuditLog(
          { actorId, action: "create", entity: "Organizer", entityId: id },
          tx,
        );
        return id;
      }
      if (
        !(await tx.organizer.findUnique({
          where: { slug },
          select: { id: true },
        }))
      ) {
        throw new Error(
          "Organizer creation conflicted on an unexpected unique constraint.",
        );
      }
    }
    throw new DomainError("Não foi possível gerar um identificador único.");
  });
}

export async function updateOrganizer(
  actorId: string,
  id: string,
  data: OrganizerData,
  validate: (item: OrganizerItem, next: OrganizerData) => void,
): Promise<void> {
  await prisma.$transaction(async (tx) => {
    await lockAdmin(tx, actorId);
    const current = await lockOrganizer(tx, id);
    validate(current, data);
    await tx.organizer.update({ where: { id }, data });
    await writeAuditLog(
      { actorId, action: "update", entity: "Organizer", entityId: id },
      tx,
    );
  });
}

export async function setOrganizerActive(
  actorId: string,
  id: string,
  active: boolean,
  validate: (item: OrganizerItem) => void,
): Promise<void> {
  await prisma.$transaction(async (tx) => {
    await lockAdmin(tx, actorId);
    const current = await lockOrganizer(tx, id);
    if (current.isActive === active)
      throw new DomainError("O organizador já está nessa situação.");
    validate(current);
    await tx.organizer.update({
      where: { id },
      data: active
        ? { isActive: true }
        : { isActive: false, sessionVersion: { increment: 1 } },
    });
    await writeAuditLog(
      {
        actorId,
        action: active ? "activate" : "deactivate",
        entity: "Organizer",
        entityId: id,
      },
      tx,
    );
  });
}
