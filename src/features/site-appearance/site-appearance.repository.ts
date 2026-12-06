import type { Prisma } from "@/generated/prisma/client";
import { AuthorizationError } from "@/lib/auth/authorization";
import { prisma } from "@/lib/db/prisma";
import { DomainError } from "@/lib/errors/domain-error";
import { writeAuditLog } from "@/lib/audit/audit-log";
import type {
  CreateCustomPaletteData,
  SitePaletteSelection,
} from "./site-appearance.schema";

const GLOBAL_SETTINGS_ID = "global";

export async function getActiveSelection(): Promise<SitePaletteSelection> {
  const settings = await prisma.siteAppearance.findUnique({
    where: { id: GLOBAL_SETTINGS_ID },
    select: { palette: true, customPaletteId: true },
  });
  if (settings?.customPaletteId) {
    return { kind: "custom", paletteId: settings.customPaletteId };
  }
  return { kind: "preset", palette: settings?.palette ?? "CURRENT" };
}

export async function getCustomPalette(id: string) {
  return prisma.siteCustomPalette.findUnique({ where: { id } });
}

export async function listCustomPalettes() {
  return prisma.siteCustomPalette.findMany({
    orderBy: { name: "asc" },
  });
}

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

export async function saveSelection(
  actorId: string,
  selection: SitePaletteSelection,
): Promise<void> {
  await prisma.$transaction(async (tx) => {
    await lockAdmin(tx, actorId);
    if (selection.kind === "custom") {
      const palette = await tx.siteCustomPalette.findUnique({
        where: { id: selection.paletteId },
        select: { id: true },
      });
      if (!palette)
        throw new DomainError("Paleta personalizada não encontrada.");
    }

    const data =
      selection.kind === "preset"
        ? { palette: selection.palette, customPaletteId: null }
        : { palette: "CURRENT" as const, customPaletteId: selection.paletteId };
    const current = await tx.siteAppearance.findUnique({
      where: { id: GLOBAL_SETTINGS_ID },
      select: { palette: true, customPaletteId: true },
    });
    if (
      current?.palette === data.palette &&
      current.customPaletteId === data.customPaletteId
    )
      return;

    await tx.siteAppearance.upsert({
      where: { id: GLOBAL_SETTINGS_ID },
      create: { id: GLOBAL_SETTINGS_ID, ...data },
      update: data,
    });
    await writeAuditLog(
      {
        actorId,
        action: "update",
        entity: "SiteAppearance",
        entityId: GLOBAL_SETTINGS_ID,
      },
      tx,
    );
  });
}

export async function createCustomPalette(
  actorId: string,
  data: CreateCustomPaletteData,
) {
  return prisma.$transaction(async (tx) => {
    await lockAdmin(tx, actorId);
    if (await tx.siteCustomPalette.findUnique({ where: { name: data.name } })) {
      throw new DomainError("Já existe uma paleta com esse nome.");
    }

    const palette = await tx.siteCustomPalette.create({
      data: { name: data.name, tokens: data.tokens },
    });
    await tx.siteAppearance.upsert({
      where: { id: GLOBAL_SETTINGS_ID },
      create: {
        id: GLOBAL_SETTINGS_ID,
        palette: "CURRENT",
        customPaletteId: palette.id,
      },
      update: { palette: "CURRENT", customPaletteId: palette.id },
    });
    await writeAuditLog(
      {
        actorId,
        action: "create",
        entity: "SiteCustomPalette",
        entityId: palette.id,
      },
      tx,
    );
    await writeAuditLog(
      {
        actorId,
        action: "update",
        entity: "SiteAppearance",
        entityId: GLOBAL_SETTINGS_ID,
      },
      tx,
    );
    return palette;
  });
}
