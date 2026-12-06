import { randomUUID } from "node:crypto";
import type { Prisma } from "@/generated/prisma/client";
import type { Role } from "@/generated/prisma/enums";
import { AuthorizationError } from "@/lib/auth/authorization";
import { DomainError } from "@/lib/errors/domain-error";
import { writeAuditLog } from "@/lib/audit/audit-log";
import { prisma } from "@/lib/db/prisma";
import { structuredContentSchema } from "@/lib/structured-content";
import type { ItineraryItem, ItineraryListQuery } from "./itinerary.query";
import type {
  AdminItineraryData,
  ItineraryData,
  UpdateItineraryData,
} from "./itinerary.schema";

type Actor = { id: string; role: Role };
export type ActorScope =
  | { role: "ADMIN"; organizerId: null }
  | { role: "ORGANIZER"; organizerId: string };
type ActorDatabase = Pick<Prisma.TransactionClient, "user" | "organizer">;

const select = {
  id: true,
  organizerId: true,
  title: true,
  description: true,
  descriptionBlocks: true,
  itinerarySteps: true,
  packingChecklist: true,
  mainDestination: true,
  additionalDestinations: true,
  attractions: true,
  activityType: true,
  difficulty: true,
  difficultyOriginal: true,
  distanceKm: true,
  elevationGainM: true,
  createdAt: true,
  updatedAt: true,
  organizer: { select: { id: true, name: true } },
} satisfies Prisma.ItinerarySelect;

type ItineraryRecord = Prisma.ItineraryGetPayload<{ select: typeof select }>;

function toItem(record: ItineraryRecord): ItineraryItem {
  return {
    ...record,
    descriptionBlocks: structuredContentSchema.parse(record.descriptionBlocks),
    itinerarySteps: structuredContentSchema.parse(record.itinerarySteps),
    packingChecklist: structuredContentSchema.parse(record.packingChecklist),
    distanceKm:
      record.distanceKm === null ? null : Number(record.distanceKm.toString()),
  };
}

async function resolveActorScope(
  client: ActorDatabase,
  actor: Actor,
): Promise<ActorScope> {
  const user = await client.user.findUnique({
    where: { id: actor.id },
    select: {
      role: true,
      isActive: true,
      organizerId: true,
      organizer: { select: { isActive: true } },
    },
  });

  if (!user?.isActive || user.role !== actor.role) {
    throw new AuthorizationError();
  }

  if (user.role === "ADMIN") return { role: "ADMIN", organizerId: null };
  if (
    user.role !== "ORGANIZER" ||
    !user.organizerId ||
    !user.organizer?.isActive
  ) {
    throw new AuthorizationError();
  }

  return { role: "ORGANIZER", organizerId: user.organizerId };
}

export async function lockActorScope(
  tx: Prisma.TransactionClient,
  actor: Actor,
): Promise<ActorScope> {
  await tx.$queryRaw`SELECT "id" FROM "users" WHERE "id" = ${actor.id} FOR UPDATE`;
  const scope = await resolveActorScope(tx, actor);

  if (scope.role === "ORGANIZER") {
    await tx.$queryRaw`SELECT "id" FROM "organizers" WHERE "id" = ${scope.organizerId} FOR UPDATE`;
    const organizer = await tx.organizer.findUnique({
      where: { id: scope.organizerId },
      select: { isActive: true },
    });
    if (!organizer?.isActive) throw new AuthorizationError();
  }

  return scope;
}

export async function shareActorScope(
  tx: Prisma.TransactionClient,
  actor: Actor,
): Promise<ActorScope> {
  await tx.$queryRaw`SELECT "id" FROM "users" WHERE "id" = ${actor.id} FOR SHARE`;
  const scope = await resolveActorScope(tx, actor);

  if (scope.role === "ORGANIZER") {
    await tx.$queryRaw`SELECT "id" FROM "organizers" WHERE "id" = ${scope.organizerId} FOR SHARE`;
    const organizer = await tx.organizer.findUnique({
      where: { id: scope.organizerId },
      select: { isActive: true },
    });
    if (!organizer?.isActive) throw new AuthorizationError();
  }

  return scope;
}

export function ownerWhere(scope: ActorScope): Prisma.ItineraryWhereInput {
  return scope.role === "ADMIN" ? {} : { organizerId: scope.organizerId };
}

export function itineraryFields(data: ItineraryData) {
  return {
    title: data.title,
    description: data.description,
    descriptionBlocks: data.descriptionBlocks,
    itinerarySteps: data.itinerarySteps,
    packingChecklist: data.packingChecklist,
    mainDestination: data.mainDestination,
    additionalDestinations: data.additionalDestinations,
    attractions: data.attractions,
    activityType: data.activityType,
    difficulty: data.difficulty,
    difficultyOriginal: data.difficultyOriginal,
    distanceKm: data.distanceKm,
    elevationGainM: data.elevationGainM,
  };
}

export async function listItineraries(actor: Actor, query: ItineraryListQuery) {
  return prisma.$transaction(async (tx) => {
    const scope = await shareActorScope(tx, actor);
    const where: Prisma.ItineraryWhereInput = {
      ...ownerWhere(scope),
      ...(query.search
        ? {
            OR: [
              { title: { contains: query.search, mode: "insensitive" } },
              {
                mainDestination: {
                  contains: query.search,
                  mode: "insensitive",
                },
              },
            ],
          }
        : {}),
    };

    const [records, total] = await Promise.all([
      tx.itinerary.findMany({
        where,
        orderBy: { [query.sortBy]: query.sortDirection },
        skip: (query.page - 1) * query.pageSize,
        take: query.pageSize,
        select,
      }),
      tx.itinerary.count({ where }),
    ]);

    return {
      items: records.map(toItem),
      total,
      page: query.page,
      pageSize: query.pageSize,
      pageCount: Math.ceil(total / query.pageSize),
    };
  });
}

export async function getItinerary(
  actor: Actor,
  id: string,
): Promise<ItineraryItem> {
  return prisma.$transaction(async (tx) => {
    const scope = await shareActorScope(tx, actor);
    const record = await tx.itinerary.findFirst({
      where: { id, ...ownerWhere(scope) },
      select,
    });
    if (!record) throw new DomainError("Roteiro não encontrado.");
    return toItem(record);
  });
}

export async function listOrganizerOptions(actor: Actor) {
  return prisma.$transaction(async (tx) => {
    const scope = await shareActorScope(tx, actor);
    if (scope.role !== "ADMIN") throw new AuthorizationError();

    return tx.organizer.findMany({
      orderBy: { name: "asc" },
      select: { id: true, name: true },
    });
  });
}

export async function createItineraryInTransaction(
  tx: Prisma.TransactionClient,
  actor: Actor,
  scope: ActorScope,
  data: ItineraryData | AdminItineraryData,
): Promise<string> {
  const requestedOrganizerId =
    "organizerId" in data ? data.organizerId : undefined;

  let organizerId: string;
  if (scope.role === "ADMIN") {
    if (!requestedOrganizerId) {
      throw new DomainError("Selecione uma organização para o roteiro.");
    }
    const organizer = await tx.organizer.findUnique({
      where: { id: requestedOrganizerId },
      select: { id: true },
    });
    if (!organizer) throw new DomainError("Organizador não encontrado.");
    organizerId = organizer.id;
  } else {
    if (requestedOrganizerId) throw new AuthorizationError();
    organizerId = scope.organizerId;
  }

  const itinerary = await tx.itinerary.create({
    data: {
      id: randomUUID(),
      organizerId,
      ...itineraryFields(data),
    },
    select: { id: true },
  });
  await writeAuditLog(
    {
      actorId: actor.id,
      action: "create",
      entity: "Itinerary",
      entityId: itinerary.id,
    },
    tx,
  );
  return itinerary.id;
}

export async function createItinerary(
  actor: Actor,
  data: ItineraryData | AdminItineraryData,
): Promise<string> {
  return prisma.$transaction(async (tx) => {
    const scope = await lockActorScope(tx, actor);
    return createItineraryInTransaction(tx, actor, scope, data);
  });
}

export async function updateItinerary(
  actor: Actor,
  input: UpdateItineraryData,
): Promise<void> {
  const { id, ...data } = input;

  await prisma.$transaction(async (tx) => {
    const scope = await lockActorScope(tx, actor);
    await tx.$queryRaw`SELECT "id" FROM "itineraries" WHERE "id" = ${id} FOR UPDATE`;
    const itinerary = await tx.itinerary.findFirst({
      where: { id, ...ownerWhere(scope) },
      select: { id: true },
    });
    if (!itinerary) throw new DomainError("Roteiro não encontrado.");

    await tx.$queryRaw`SELECT "id" FROM "trips" WHERE "itineraryId" = ${id} ORDER BY "id" FOR UPDATE`;
    await tx.trip.updateMany({
      where: { itineraryId: id },
      data: {
        reviewStatus: "NOT_SUBMITTED",
        reviewedById: null,
        reviewedAt: null,
        rejectionReason: null,
      },
    });
    await tx.trip.updateMany({
      where: { itineraryId: id, publicationStatus: "PUBLISHED" },
      data: { publicationStatus: "UNPUBLISHED" },
    });
    await tx.itinerary.update({
      where: { id },
      data: itineraryFields(data),
    });
    await writeAuditLog(
      {
        actorId: actor.id,
        action: "update",
        entity: "Itinerary",
        entityId: id,
      },
      tx,
    );
  });
}
