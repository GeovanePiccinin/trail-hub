import { randomUUID } from "node:crypto";
import type { Prisma } from "@/generated/prisma/client";
import type { Role } from "@/generated/prisma/enums";
import { writeAuditLog } from "@/lib/audit/audit-log";
import { prisma } from "@/lib/db/prisma";
import { structuredContentSchema } from "@/lib/structured-content";
import { DomainError } from "@/lib/errors/domain-error";
import {
  createItineraryInTransaction,
  lockActorScope,
  ownerWhere,
  shareActorScope,
} from "@/features/itinerary/itinerary.repository";
import type {
  TripItem,
  TripItineraryOption,
  TripListQuery,
  TripListResult,
  TripSuggestions,
  TripStopItem,
} from "./trip.query";
import type {
  CreateAdminTripData,
  CreateTripData,
  UpdateTripData,
} from "./trip.schema";
import { createTripSlugBase } from "./trip.slug";

type Actor = { id: string; role: Role };

const select = {
  id: true,
  slug: true,
  itineraryId: true,
  startDate: true,
  endDate: true,
  departureAt: true,
  returnAt: true,
  stops: {
    orderBy: { position: "asc" },
    select: { type: true, name: true, time: true, notes: true },
  },
  format: true,
  basePrice: true,
  guides: {
    orderBy: { guide: { name: "asc" } },
    select: { guide: { select: { id: true, name: true } } },
  },
  priceDetails: true,
  paymentConditions: true,
  includedItems: true,
  excludedItems: true,
  includedDetails: true,
  excludedDetails: true,
  warnings: true,
  logisticsDetails: true,
  availabilityStatus: true,
  remainingSpots: true,
  publicationStatus: true,
  reviewStatus: true,
  rejectionReason: true,
  createdAt: true,
  updatedAt: true,
  itinerary: {
    select: {
      id: true,
      title: true,
      organizerId: true,
      organizer: { select: { id: true, name: true } },
    },
  },
} satisfies Prisma.TripSelect;

type TripRecord = Prisma.TripGetPayload<{ select: typeof select }>;

function toDay(date: Date | null): string | null {
  return date ? date.toISOString().slice(0, 10) : null;
}

const BRASILIA_OFFSET_MS = 3 * 60 * 60 * 1000;

function toLocalDateTime(date: Date | null): string | null {
  return date
    ? new Date(date.getTime() - BRASILIA_OFFSET_MS).toISOString().slice(0, 16)
    : null;
}

function toItem(record: TripRecord): TripItem {
  return {
    ...record,
    includedDetails: structuredContentSchema.parse(record.includedDetails),
    excludedDetails: structuredContentSchema.parse(record.excludedDetails),
    guides: record.guides.map(({ guide }) => guide),
    startDate: toDay(record.startDate),
    endDate: toDay(record.endDate),
    departureAt: toLocalDateTime(record.departureAt),
    returnAt: toLocalDateTime(record.returnAt),
    basePrice:
      record.basePrice === null ? null : Number(record.basePrice.toString()),
  };
}

function tripFields(data: Omit<UpdateTripData, "id" | "stops" | "guideIds">) {
  return {
    startDate: data.startDate,
    endDate: data.endDate,
    departureAt: data.departureAt,
    returnAt: data.returnAt,
    format: data.format,
    basePrice: data.basePrice,
    priceDetails: data.priceDetails,
    paymentConditions: data.paymentConditions,
    includedItems: data.includedItems,
    excludedItems: data.excludedItems,
    includedDetails: data.includedDetails,
    excludedDetails: data.excludedDetails,
    warnings: data.warnings,
    logisticsDetails: data.logisticsDetails,
    availabilityStatus: data.availabilityStatus,
    remainingSpots: data.remainingSpots,
  };
}

function stopRows(tripId: string, stops: TripStopItem[]) {
  return stops.map((stop, position) => ({
    id: randomUUID(),
    tripId,
    position,
    ...stop,
  }));
}

async function replaceGuides(
  tx: Prisma.TransactionClient,
  tripId: string,
  itineraryId: string,
  guideIds: string[],
): Promise<void> {
  if (guideIds.length > 0) {
    const itinerary = await tx.itinerary.findUniqueOrThrow({
      where: { id: itineraryId },
      select: { organizerId: true },
    });
    const valid = await tx.guide.count({
      where: { id: { in: guideIds }, organizerId: itinerary.organizerId },
    });
    if (valid !== guideIds.length) throw new DomainError("Guia inválido.");
  }
  await tx.tripGuide.deleteMany({ where: { tripId } });
  if (guideIds.length > 0) {
    await tx.tripGuide.createMany({
      data: guideIds.map((guideId) => ({ tripId, guideId })),
    });
  }
}

export async function listTrips(
  actor: Actor,
  query: TripListQuery,
): Promise<TripListResult> {
  return prisma.$transaction(async (tx) => {
    const scope = await shareActorScope(tx, actor);
    const where: Prisma.TripWhereInput = {
      ...(query.reviewStatus ? { reviewStatus: query.reviewStatus } : {}),
      itinerary: {
        ...ownerWhere(scope),
        ...(query.search
          ? { title: { contains: query.search, mode: "insensitive" } }
          : {}),
      },
    };
    const [records, total] = await Promise.all([
      tx.trip.findMany({
        where,
        orderBy: { [query.sortBy]: query.sortDirection },
        skip: (query.page - 1) * query.pageSize,
        take: query.pageSize,
        select,
      }),
      tx.trip.count({ where }),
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

export async function getTrip(actor: Actor, id: string): Promise<TripItem> {
  return prisma.$transaction(async (tx) => {
    const scope = await shareActorScope(tx, actor);
    const record = await tx.trip.findFirst({
      where: { id, itinerary: ownerWhere(scope) },
      select,
    });
    if (!record) throw new DomainError("Passeio não encontrado.");
    return toItem(record);
  });
}

export async function listItineraryOptions(
  actor: Actor,
): Promise<TripItineraryOption[]> {
  return prisma.$transaction(async (tx) => {
    const scope = await shareActorScope(tx, actor);
    return tx.itinerary.findMany({
      where: ownerWhere(scope),
      orderBy: { title: "asc" },
      select: {
        id: true,
        title: true,
        organizer: { select: { id: true, name: true } },
      },
    });
  });
}

export async function listUsedItems(actor: Actor): Promise<TripSuggestions> {
  return prisma.$transaction(async (tx) => {
    const scope = await shareActorScope(tx, actor);
    const records = await tx.trip.findMany({
      where: { itinerary: ownerWhere(scope) },
      orderBy: { updatedAt: "desc" },
      take: 200,
      select: {
        includedItems: true,
        excludedItems: true,
        paymentConditions: true,
        stops: { select: { name: true } },
      },
    });
    return {
      includedItems: records.flatMap((record) => record.includedItems),
      excludedItems: records.flatMap((record) => record.excludedItems),
      paymentConditions: records.flatMap((record) => record.paymentConditions),
      stops: records.flatMap((record) => record.stops.map((s) => s.name)),
    };
  });
}

export async function createTrip(
  actor: Actor,
  data: CreateTripData | CreateAdminTripData,
): Promise<string> {
  const { itineraryId, newItinerary, stops, guideIds, ...fields } = data;

  return prisma.$transaction(async (tx) => {
    const scope = await lockActorScope(tx, actor);

    let resolvedItineraryId: string;
    let title: string;
    if (newItinerary) {
      resolvedItineraryId = await createItineraryInTransaction(
        tx,
        actor,
        scope,
        newItinerary,
      );
      title = newItinerary.title;
    } else {
      if (!itineraryId) throw new DomainError("Selecione um roteiro.");
      await tx.$queryRaw`SELECT "id" FROM "itineraries" WHERE "id" = ${itineraryId} FOR SHARE`;
      const itinerary = await tx.itinerary.findFirst({
        where: { id: itineraryId, ...ownerWhere(scope) },
        select: { id: true, title: true },
      });
      if (!itinerary) throw new DomainError("Roteiro não encontrado.");
      resolvedItineraryId = itinerary.id;
      title = itinerary.title;
    }

    const baseSlug = createTripSlugBase(title, fields.startDate);
    for (let attempt = 1; attempt <= 100; attempt++) {
      const slug = attempt === 1 ? baseSlug : `${baseSlug}-${attempt}`;
      const id = randomUUID();
      const inserted = await tx.trip.createMany({
        data: [
          {
            id,
            slug,
            itineraryId: resolvedItineraryId,
            ...tripFields(fields),
          },
        ],
        skipDuplicates: true,
      });
      if (inserted.count === 1) {
        if (stops.length > 0) {
          await tx.tripStop.createMany({ data: stopRows(id, stops) });
        }
        await replaceGuides(tx, id, resolvedItineraryId, guideIds);
        await writeAuditLog(
          { actorId: actor.id, action: "create", entity: "Trip", entityId: id },
          tx,
        );
        return id;
      }
    }
    throw new DomainError("Não foi possível gerar um identificador único.");
  });
}

export async function updateTrip(
  actor: Actor,
  input: UpdateTripData,
): Promise<void> {
  const { id, stops, guideIds, ...data } = input;

  await prisma.$transaction(async (tx) => {
    const scope = await lockActorScope(tx, actor);
    await tx.$queryRaw`SELECT "id" FROM "trips" WHERE "id" = ${id} FOR UPDATE`;
    const trip = await tx.trip.findFirst({
      where: { id, itinerary: ownerWhere(scope) },
      select: { id: true, itineraryId: true, publicationStatus: true },
    });
    if (!trip) throw new DomainError("Passeio não encontrado.");

    // Editar invalida a aprovação e oculta um passeio publicado.
    await tx.trip.update({
      where: { id },
      data: {
        ...tripFields(data),
        reviewStatus: "NOT_SUBMITTED",
        reviewedById: null,
        reviewedAt: null,
        rejectionReason: null,
        ...(trip.publicationStatus === "PUBLISHED"
          ? { publicationStatus: "UNPUBLISHED" as const }
          : {}),
      },
    });
    await replaceGuides(tx, id, trip.itineraryId, guideIds);
    await tx.tripStop.deleteMany({ where: { tripId: id } });
    if (stops.length > 0) {
      await tx.tripStop.createMany({ data: stopRows(id, stops) });
    }
    await writeAuditLog(
      { actorId: actor.id, action: "update", entity: "Trip", entityId: id },
      tx,
    );
  });
}
