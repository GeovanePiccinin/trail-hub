import { randomUUID } from "node:crypto";
import { Prisma } from "@/generated/prisma/client";
import { prisma } from "@/lib/db/prisma";
import { AuthorizationError } from "@/lib/auth/authorization";
import { writeAuditLog } from "@/lib/audit/audit-log";
import { DomainError } from "@/lib/errors/domain-error";
import type {
  CreateAccountData,
  UpdateAccountData,
} from "./organizer-account.schema";
import type {
  AccountItem,
  AccountListQuery,
  AccountListResult,
} from "./organizer-account.query";

const select = {
  id: true,
  name: true,
  email: true,
  isActive: true,
  organizer: { select: { id: true, name: true } },
  createdAt: true,
} satisfies Prisma.UserSelect;

function toItem(
  user: Prisma.UserGetPayload<{ select: typeof select }>,
): AccountItem {
  if (!user.organizer)
    throw new Error("Organizer account has no organization.");
  return { ...user, organizer: user.organizer };
}

async function lockAdmin(tx: Prisma.TransactionClient, id: string) {
  await tx.$queryRaw`SELECT "id" FROM "users" WHERE "id" = ${id} FOR UPDATE`;
  const actor = await tx.user.findUnique({
    where: { id },
    select: { role: true, isActive: true },
  });
  if (!actor?.isActive || actor.role !== "ADMIN")
    throw new AuthorizationError();
}

async function lockAccount(tx: Prisma.TransactionClient, id: string) {
  await tx.$queryRaw`SELECT "id" FROM "users" WHERE "id" = ${id} FOR UPDATE`;
  const user = await tx.user.findUnique({ where: { id } });
  if (!user || user.role !== "ORGANIZER" || !user.organizerId) {
    throw new DomainError("Conta de organizador não encontrada.");
  }
  return user;
}

async function invalidateLinks(
  tx: Prisma.TransactionClient,
  userId: string,
  now: Date,
) {
  await tx.accountAccessLink.updateMany({
    where: { userId, usedAt: null, invalidatedAt: null },
    data: { invalidatedAt: now },
  });
}

async function withEmailConflict<T>(
  email: string,
  operation: () => Promise<T>,
): Promise<T> {
  try {
    return await operation();
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002"
    ) {
      const existing = await prisma.$queryRaw<{ id: string }[]>`
        SELECT "id" FROM "users" WHERE lower(btrim("email")) = ${email}
      `;
      if (existing.length) throw new DomainError("Este e-mail já está em uso.");
    }
    throw error;
  }
}

export async function listAccounts(
  query: AccountListQuery,
): Promise<AccountListResult> {
  const where: Prisma.UserWhereInput = {
    role: "ORGANIZER",
    organizerId: { not: null },
    ...(query.search
      ? {
          OR: [
            { name: { contains: query.search, mode: "insensitive" } },
            { email: { contains: query.search, mode: "insensitive" } },
          ],
        }
      : {}),
  };
  const [users, total] = await prisma.$transaction([
    prisma.user.findMany({
      where,
      select,
      orderBy: { [query.sortBy]: query.sortDirection },
      skip: (query.page - 1) * query.pageSize,
      take: query.pageSize,
    }),
    prisma.user.count({ where }),
  ]);
  return {
    items: users.map(toItem),
    total,
    page: query.page,
    pageSize: query.pageSize,
    pageCount: Math.ceil(total / query.pageSize),
  };
}

export async function getAccount(id: string): Promise<AccountItem> {
  const user = await prisma.user.findFirst({
    where: { id, role: "ORGANIZER", organizerId: { not: null } },
    select,
  });
  if (!user) throw new DomainError("Conta de organizador não encontrada.");
  return toItem(user);
}

export async function createAccount(
  actorId: string,
  data: CreateAccountData,
): Promise<string> {
  return withEmailConflict(data.email, () =>
    prisma.$transaction(async (tx) => {
      await lockAdmin(tx, actorId);
      if (
        !(await tx.organizer.findUnique({
          where: { id: data.organizerId },
          select: { id: true },
        }))
      ) {
        throw new DomainError("Organizador não encontrado.");
      }
      const user = await tx.user.create({
        data: {
          id: randomUUID(),
          ...data,
          role: "ORGANIZER",
          isActive: true,
          passwordHash: null,
        },
      });
      await writeAuditLog(
        {
          actorId,
          action: "create",
          entity: "OrganizerAccount",
          entityId: user.id,
        },
        tx,
      );
      return user.id;
    }),
  );
}

export async function updateAccount(
  actorId: string,
  { id, ...data }: UpdateAccountData,
): Promise<void> {
  return withEmailConflict(data.email, () =>
    prisma.$transaction(async (tx) => {
      await lockAdmin(tx, actorId);
      const user = await lockAccount(tx, id);
      const changedEmail = user.email.trim().toLowerCase() !== data.email;
      if (changedEmail) await invalidateLinks(tx, id, new Date());
      await tx.user.update({
        where: { id },
        data: {
          name: data.name,
          ...(changedEmail
            ? {
                email: data.email,
                passwordHash: null,
                sessionVersion: { increment: 1 },
              }
            : {}),
        },
      });
      await writeAuditLog(
        { actorId, action: "update", entity: "OrganizerAccount", entityId: id },
        tx,
      );
    }),
  );
}

export async function setAccountActive(
  actorId: string,
  id: string,
  active: boolean,
): Promise<void> {
  await prisma.$transaction(async (tx) => {
    await lockAdmin(tx, actorId);
    const user = await lockAccount(tx, id);
    if (user.isActive === active)
      throw new DomainError("A conta já está nesta situação.");
    if (!active) await invalidateLinks(tx, id, new Date());
    await tx.user.update({
      where: { id },
      data: {
        isActive: active,
        ...(!active ? { sessionVersion: { increment: 1 } } : {}),
      },
    });
    await writeAuditLog(
      {
        actorId,
        action: active ? "activate" : "deactivate",
        entity: "OrganizerAccount",
        entityId: id,
      },
      tx,
    );
  });
}

export async function issueLink(
  actorId: string,
  id: string,
  tokenHash: string,
): Promise<void> {
  await prisma.$transaction(async (tx) => {
    await lockAdmin(tx, actorId);
    const user = await lockAccount(tx, id);
    if (!user.isActive)
      throw new DomainError("Ative a conta antes de gerar um link.");
    const now = new Date();
    await invalidateLinks(tx, id, now);
    await tx.accountAccessLink.create({
      data: {
        userId: id,
        tokenHash,
        purpose: user.passwordHash ? "RECOVERY" : "FIRST_ACCESS",
        expiresAt: new Date(now.getTime() + 24 * 60 * 60 * 1000),
      },
    });
    await writeAuditLog(
      {
        actorId,
        action: "issue-link",
        entity: "OrganizerAccount",
        entityId: id,
      },
      tx,
    );
  });
}

export async function consumeLink(
  tokenHash: string,
  passwordHash: string,
): Promise<void> {
  await prisma.$transaction(async (tx) => {
    const link = await tx.accountAccessLink.findUnique({
      where: { tokenHash },
      select: { userId: true },
    });
    if (!link) throw new DomainError("Link inválido ou expirado.");
    const user = await lockAccount(tx, link.userId);
    if (!user.isActive) throw new DomainError("Link inválido ou expirado.");
    const now = new Date();
    const consumed = await tx.accountAccessLink.updateMany({
      where: {
        tokenHash,
        userId: user.id,
        usedAt: null,
        invalidatedAt: null,
        expiresAt: { gt: now },
      },
      data: { usedAt: now },
    });
    if (consumed.count !== 1)
      throw new DomainError("Link inválido ou expirado.");
    await tx.user.update({
      where: { id: user.id },
      data: { passwordHash, sessionVersion: { increment: 1 } },
    });
    await writeAuditLog(
      {
        action: "reset-password",
        entity: "OrganizerAccount",
        entityId: user.id,
      },
      tx,
    );
  });
}
