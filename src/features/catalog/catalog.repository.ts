import type { Prisma } from "@/generated/prisma/client";
import { prisma } from "@/lib/db/prisma";
import {
  CATALOG_PAGE_SIZE,
  type CatalogListResult,
  type CatalogQuery,
  type CatalogTripCard,
  type CatalogTripDetail,
} from "./catalog.query";

const SP_OFFSET = "-03:00";

const cardSelect = {
  slug: true,
  format: true,
  departureAt: true,
  returnAt: true,
  startDate: true,
  endDate: true,
  basePrice: true,
  availabilityStatus: true,
  includedItems: true,
  itinerary: {
    select: {
      title: true,
      mainDestination: true,
      difficulty: true,
      distanceKm: true,
      organizer: { select: { name: true, slug: true } },
    },
  },
  images: {
    select: { id: true, alt: true },
    orderBy: [{ isCover: "desc" }, { position: "asc" }],
    take: 6,
  },
  stops: {
    where: { type: "BOARDING" },
    select: { name: true },
    orderBy: { position: "asc" },
    take: 1,
  },
} satisfies Prisma.TripSelect;

type CardRecord = Prisma.TripGetPayload<{ select: typeof cardSelect }>;

// Elegibilidade pública: nada fora deste filtro é exposto.
function eligibleWhere(now = new Date()): Prisma.TripWhereInput {
  const today = new Date(
    Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()),
  );
  return {
    isActive: true,
    publicationStatus: "PUBLISHED",
    reviewStatus: "APPROVED",
    occurrenceStatus: "SCHEDULED",
    itinerary: { organizer: { isActive: true } },
    OR: [
      { departureAt: { gte: now } },
      { departureAt: null, startDate: { gte: today } },
    ],
  };
}

function monthRange(month: string) {
  const [year, mon] = month.split("-").map(Number);
  const next =
    mon === 12
      ? `${year + 1}-01`
      : `${year}-${String(mon + 1).padStart(2, "0")}`;
  return {
    from: new Date(`${month}-01T00:00:00${SP_OFFSET}`),
    to: new Date(`${next}-01T00:00:00${SP_OFFSET}`),
  };
}

function toCard(record: CardRecord): CatalogTripCard {
  const { itinerary } = record;
  return {
    slug: record.slug,
    title: itinerary.title,
    destination: itinerary.mainDestination,
    difficulty: itinerary.difficulty,
    distanceKm: itinerary.distanceKm ? Number(itinerary.distanceKm) : null,
    format: record.format,
    departureAt: record.departureAt?.toISOString() ?? null,
    returnAt: record.returnAt?.toISOString() ?? null,
    startDate: record.startDate?.toISOString() ?? null,
    endDate: record.endDate?.toISOString() ?? null,
    basePrice: record.basePrice ? Number(record.basePrice) : null,
    availability: record.availabilityStatus,
    coverImageId: record.images[0]?.id ?? null,
    coverAlt: record.images[0]?.alt ?? null,
    images: record.images,
    highlights: record.includedItems.slice(0, 2),
    boarding: record.stops[0]?.name ?? null,
    organizer: itinerary.organizer,
  };
}

export async function listEligible(
  query: CatalogQuery,
  organizerSlug?: string,
): Promise<CatalogListResult> {
  const and: Prisma.TripWhereInput[] = [eligibleWhere()];
  if (organizerSlug) {
    and.push({ itinerary: { organizer: { slug: organizerSlug } } });
  }
  if (query.q) {
    and.push({
      OR: [
        { itinerary: { title: { contains: query.q, mode: "insensitive" } } },
        {
          itinerary: {
            mainDestination: { contains: query.q, mode: "insensitive" },
          },
        },
        { itinerary: { attractions: { has: query.q } } },
      ],
    });
  }
  if (query.month) {
    const { from, to } = monthRange(query.month);
    and.push({
      OR: [
        { departureAt: { gte: from, lt: to } },
        {
          departureAt: null,
          startDate: {
            gte: new Date(from.toISOString().slice(0, 10)),
            lt: new Date(to.toISOString().slice(0, 10)),
          },
        },
      ],
    });
  }
  if (query.format) and.push({ format: query.format });
  if (query.difficulty) {
    and.push({ itinerary: { difficulty: query.difficulty } });
  }
  // Preço desconhecido não satisfaz um teto de preço.
  if (query.maxPrice) and.push({ basePrice: { lte: query.maxPrice } });
  if (query.hideSoldOut) {
    and.push({ availabilityStatus: { not: "SOLD_OUT" } });
  }

  const where: Prisma.TripWhereInput = { AND: and };
  const orderBy: Prisma.TripOrderByWithRelationInput[] =
    query.sort === "price"
      ? [
          { basePrice: { sort: "asc", nulls: "last" } },
          { departureAt: { sort: "asc", nulls: "last" } },
        ]
      : [
          { departureAt: { sort: "asc", nulls: "last" } },
          { startDate: { sort: "asc", nulls: "last" } },
        ];

  const total = await prisma.trip.count({ where });
  const totalPages = Math.max(1, Math.ceil(total / CATALOG_PAGE_SIZE));
  const page = Math.min(query.page, totalPages);
  const rows = await prisma.trip.findMany({
    where,
    orderBy: [...orderBy, { id: "asc" }],
    skip: (page - 1) * CATALOG_PAGE_SIZE,
    take: CATALOG_PAGE_SIZE,
    select: cardSelect,
  });
  return { items: rows.map(toCard), total, page, totalPages };
}

export async function findEligibleBySlug(
  slug: string,
): Promise<CatalogTripDetail | null> {
  const row = await prisma.trip.findFirst({
    where: { AND: [eligibleWhere(), { slug }] },
    select: {
      ...cardSelect,
      paymentConditions: true,
      includedItems: true,
      excludedItems: true,
      priceDetails: true,
      logisticsDetails: true,
      remainingSpots: true,
      images: {
        select: { id: true, alt: true },
        orderBy: [{ isCover: "desc" }, { position: "asc" }],
      },
      stops: {
        select: { type: true, name: true, time: true, notes: true },
        orderBy: { position: "asc" },
      },
      itinerary: {
        select: {
          title: true,
          description: true,
          mainDestination: true,
          attractions: true,
          difficulty: true,
          distanceKm: true,
          elevationGainM: true,
          organizer: {
            select: {
              name: true,
              slug: true,
              description: true,
              whatsapp: true,
              instagramUrl: true,
              websiteUrl: true,
            },
          },
        },
      },
    },
  });
  if (!row) return null;
  const { organizer: _organizer, ...card } = toCard(row as CardRecord);
  void _organizer;
  const { itinerary } = row;
  return {
    ...card,
    description: itinerary.description,
    attractions: itinerary.attractions,
    elevationGainM: itinerary.elevationGainM,
    priceDetails: row.priceDetails,
    paymentConditions: row.paymentConditions,
    includedItems: row.includedItems,
    excludedItems: row.excludedItems,
    logisticsDetails: row.logisticsDetails,
    remainingSpots: row.remainingSpots,
    images: row.images,
    stops: row.stops,
    organizer: itinerary.organizer,
  };
}

export async function findActiveOrganizer(slug: string) {
  return prisma.organizer.findFirst({
    where: { slug, isActive: true },
    select: {
      name: true,
      slug: true,
      description: true,
      whatsapp: true,
      instagramUrl: true,
      websiteUrl: true,
    },
  });
}

export async function findEligibleImage(id: string) {
  return prisma.tripImage.findFirst({
    where: { id, trip: eligibleWhere() },
    select: { storageKey: true, contentType: true },
  });
}
