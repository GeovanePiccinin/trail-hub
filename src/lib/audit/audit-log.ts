import { prisma } from "@/lib/db/prisma";
import type { Prisma } from "@/generated/prisma/client";

export type AuditAction =
  | "create"
  | "update"
  | "delete"
  | "complete"
  | "login"
  | "activate"
  | "deactivate"
  | "issue-link"
  | "reset-password";

interface WriteAuditLogInput {
  actorId?: string;
  action: AuditAction;
  entity: string;
  entityId?: string;
}

export async function writeAuditLog(
  input: WriteAuditLogInput,
  client: Pick<Prisma.TransactionClient, "auditLog"> = prisma,
): Promise<void> {
  await client.auditLog.create({
    data: {
      actorId: input.actorId,
      action: input.action,
      entity: input.entity,
      entityId: input.entityId,
    },
  });
}
