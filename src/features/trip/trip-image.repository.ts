import { randomUUID } from "node:crypto";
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
import { getStorage } from "@/lib/storage/storage";
import { detectImageType, MAX_IMAGE_BYTES } from "@/lib/storage/image-type";

type Actor = { id: string; role: Role };

export const MAX_IMAGES_PER_TRIP = 10;

export type TripImageItem = {
  id: string;
  alt: string | null;
  isCover: boolean;
};

const imageSelect = {
  id: true,
  alt: true,
  isCover: true,
} satisfies Prisma.TripImageSelect;

export async function listImages(
  actor: Actor,
  tripId: string,
): Promise<TripImageItem[]> {
  return prisma.$transaction(async (tx) => {
    const scope = await shareActorScope(tx, actor);
    return tx.tripImage.findMany({
      where: { tripId, trip: { itinerary: ownerWhere(scope) } },
      orderBy: { position: "asc" },
      select: imageSelect,
    });
  });
}

export async function addImage(
  actor: Actor,
  tripId: string,
  data: Buffer,
  alt: string | null,
): Promise<TripImageItem> {
  if (data.length === 0 || data.length > MAX_IMAGE_BYTES) {
    throw new DomainError("A imagem deve ter até 5 MB.");
  }
  const type = detectImageType(data);
  if (!type) throw new DomainError("Use imagens JPEG, PNG ou WebP.");

  const storageKey = `${randomUUID()}.${type.extension}`;
  const storage = getStorage();
  await storage.put(storageKey, data);

  try {
    return await prisma.$transaction(async (tx) => {
      const scope = await lockActorScope(tx, actor);
      await tx.$queryRaw`SELECT "id" FROM "trips" WHERE "id" = ${tripId} FOR UPDATE`;
      const trip = await tx.trip.findFirst({
        where: { id: tripId, itinerary: ownerWhere(scope) },
        select: { id: true },
      });
      if (!trip) throw new DomainError("Passeio não encontrado.");

      const existing = await tx.tripImage.findMany({
        where: { tripId },
        select: { position: true },
      });
      if (existing.length >= MAX_IMAGES_PER_TRIP) {
        throw new DomainError(
          `Limite de ${MAX_IMAGES_PER_TRIP} imagens por passeio.`,
        );
      }

      const image = await tx.tripImage.create({
        data: {
          tripId,
          storageKey,
          contentType: type.contentType,
          size: data.length,
          alt,
          isCover: existing.length === 0,
          position:
            existing.reduce((max, i) => Math.max(max, i.position), -1) + 1,
        },
        select: imageSelect,
      });
      await writeAuditLog(
        {
          actorId: actor.id,
          action: "create",
          entity: "TripImage",
          entityId: image.id,
        },
        tx,
      );
      return image;
    });
  } catch (error) {
    await storage.delete(storageKey).catch(() => undefined);
    throw error;
  }
}

async function findOwnedImage(
  tx: Prisma.TransactionClient,
  actor: Actor,
  id: string,
) {
  const scope = await lockActorScope(tx, actor);
  const image = await tx.tripImage.findFirst({
    where: { id, trip: { itinerary: ownerWhere(scope) } },
    select: { id: true, tripId: true, storageKey: true, isCover: true },
  });
  if (!image) throw new DomainError("Imagem não encontrada.");
  return image;
}

export async function removeImage(actor: Actor, id: string): Promise<void> {
  const storageKey = await prisma.$transaction(async (tx) => {
    const image = await findOwnedImage(tx, actor, id);
    await tx.tripImage.delete({ where: { id } });
    if (image.isCover) {
      const next = await tx.tripImage.findFirst({
        where: { tripId: image.tripId },
        orderBy: { position: "asc" },
        select: { id: true },
      });
      if (next) {
        await tx.tripImage.update({
          where: { id: next.id },
          data: { isCover: true },
        });
      }
    }
    await writeAuditLog(
      {
        actorId: actor.id,
        action: "delete",
        entity: "TripImage",
        entityId: id,
      },
      tx,
    );
    return image.storageKey;
  });
  await getStorage()
    .delete(storageKey)
    .catch(() => undefined);
}

export async function setCover(actor: Actor, id: string): Promise<void> {
  await prisma.$transaction(async (tx) => {
    const image = await findOwnedImage(tx, actor, id);
    await tx.tripImage.updateMany({
      where: { tripId: image.tripId },
      data: { isCover: false },
    });
    await tx.tripImage.update({ where: { id }, data: { isCover: true } });
  });
}

export async function updateAlt(
  actor: Actor,
  id: string,
  alt: string | null,
): Promise<void> {
  await prisma.$transaction(async (tx) => {
    await findOwnedImage(tx, actor, id);
    await tx.tripImage.update({ where: { id }, data: { alt } });
  });
}

export async function readImage(
  actor: Actor,
  id: string,
): Promise<{ data: Buffer; contentType: string } | null> {
  const image = await prisma.$transaction(async (tx) => {
    const scope = await shareActorScope(tx, actor);
    return tx.tripImage.findFirst({
      where: { id, trip: { itinerary: ownerWhere(scope) } },
      select: { storageKey: true, contentType: true },
    });
  });
  if (!image) return null;
  const data = await getStorage().get(image.storageKey);
  return data ? { data, contentType: image.contentType } : null;
}
