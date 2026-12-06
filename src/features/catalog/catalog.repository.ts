import { Prisma } from "@/generated/prisma/client";
import { prisma } from "@/lib/db/prisma";
import { structuredContentSchema } from "@/lib/structured-content";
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
  const today = new Date(`${localDay(now)}T00:00:00Z`);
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

function dateRange(from: string, to: string): Prisma.TripWhereInput {
  return {
    OR: [
      {
        departureAt: {
          gte: new Date(`${from}T00:00:00${SP_OFFSET}`),
          lt: new Date(`${to}T00:00:00${SP_OFFSET}`),
        },
      },
      {
        departureAt: null,
        startDate: {
          gte: new Date(`${from}T00:00:00Z`),
          lt: new Date(`${to}T00:00:00Z`),
        },
      },
    ],
  };
}

function addDays(day: string, days: number): string {
  const date = new Date(`${day}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}

function localDay(date = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/Sao_Paulo",
  }).format(date);
}

async function categoryIds(
  category: "weekend" | "expedition",
): Promise<string[]> {
  const condition =
    category === "weekend"
      ? Prisma.sql`EXTRACT(ISODOW FROM start_day) = 5 AND end_day > start_day AND end_day <= start_day + 2
        OR EXTRACT(ISODOW FROM start_day) = 6 AND end_day = start_day + 1`
      : Prisma.sql`end_day - start_day >= 3`;
  const rows = await prisma.$queryRaw<{ id: string }[]>`
    SELECT id FROM (
      SELECT id,
        COALESCE(("departureAt" AT TIME ZONE 'America/Sao_Paulo')::date, "startDate")::date AS start_day,
        COALESCE(("returnAt" AT TIME ZONE 'America/Sao_Paulo')::date, "endDate")::date AS end_day
      FROM trips
    ) AS dates WHERE ${condition}
  `;
  return rows.map(({ id }) => id);
}

async function buildWhere(
  query: CatalogQuery,
  organizerSlug?: string,
  includeDate = true,
): Promise<Prisma.TripWhereInput> {
  const and: Prisma.TripWhereInput[] = [eligibleWhere()];
  if (organizerSlug)
    and.push({ itinerary: { organizer: { slug: organizerSlug } } });
  if (query.organizer)
    and.push({ itinerary: { organizer: { slug: query.organizer } } });
  if (query.destination)
    and.push({ itinerary: { mainDestination: query.destination } });
  if (query.q) {
    and.push({
      OR: [
        { itinerary: { title: { contains: query.q, mode: "insensitive" } } },
        {
          itinerary: {
            mainDestination: { contains: query.q, mode: "insensitive" },
          },
        },
        {
          itinerary: {
            organizer: { name: { contains: query.q, mode: "insensitive" } },
          },
        },
        { itinerary: { attractions: { has: query.q } } },
      ],
    });
  }
  if (query.month) {
    const { from, to } = monthRange(query.month);
    and.push(
      dateRange(from.toISOString().slice(0, 10), to.toISOString().slice(0, 10)),
    );
  }
  if (query.period) {
    const today = localDay();
    if (query.period === "15days")
      and.push(dateRange(today, addDays(today, 15)));
    else {
      const weekday = new Date(`${today}T00:00:00Z`).getUTCDay();
      const saturday = addDays(today, weekday === 0 ? -1 : 6 - weekday);
      and.push(
        dateRange(saturday < today ? today : saturday, addDays(saturday, 2)),
      );
    }
  }
  if (includeDate && query.date)
    and.push(dateRange(query.date, addDays(query.date, 1)));
  if (query.format) and.push({ format: query.format });
  if (query.category)
    and.push({ id: { in: await categoryIds(query.category) } });
  if (query.difficulty)
    and.push({ itinerary: { difficulty: query.difficulty } });
  if (query.maxPrice) and.push({ basePrice: { lte: query.maxPrice } });
  if (query.hideSoldOut) and.push({ availabilityStatus: { not: "SOLD_OUT" } });
  return { AND: and };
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
  const where = await buildWhere(query, organizerSlug);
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

export async function listFilterOptions(organizerSlug?: string) {
  const rows = await prisma.trip.findMany({
    where: {
      AND: [
        eligibleWhere(),
        ...(organizerSlug
          ? [{ itinerary: { organizer: { slug: organizerSlug } } }]
          : []),
      ],
    },
    select: {
      itinerary: {
        select: {
          mainDestination: true,
          organizer: { select: { name: true, slug: true } },
        },
      },
    },
    distinct: ["itineraryId"],
  });
  return {
    destinations: [
      ...new Set(
        rows
          .map(({ itinerary }) => itinerary.mainDestination)
          .filter((value): value is string => Boolean(value)),
      ),
    ].sort((a, b) => a.localeCompare(b, "pt-BR")),
    organizers: [
      ...new Map(
        rows.map(({ itinerary }) => [
          itinerary.organizer.slug,
          itinerary.organizer,
        ]),
      ).values(),
    ].sort((a, b) => a.name.localeCompare(b.name, "pt-BR")),
  };
}

export async function listCalendarDays(
  query: CatalogQuery,
  month: string,
  organizerSlug?: string,
) {
  const { from, to } = monthRange(month);
  const where = await buildWhere(query, organizerSlug, false);
  const rows = await prisma.trip.findMany({
    where: {
      AND: [
        where,
        dateRange(
          from.toISOString().slice(0, 10),
          to.toISOString().slice(0, 10),
        ),
      ],
    },
    select: { departureAt: true, startDate: true },
  });
  const counts = new Map<string, number>();
  for (const row of rows) {
    const day = row.departureAt
      ? localDay(row.departureAt)
      : row.startDate?.toISOString().slice(0, 10);
    if (day) counts.set(day, (counts.get(day) ?? 0) + 1);
  }
  return [...counts].map(([date, count]) => ({ date, count }));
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
      includedDetails: true,
      excludedDetails: true,
      warnings: true,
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
          descriptionBlocks: true,
          itinerarySteps: true,
          packingChecklist: true,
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
    descriptionBlocks: structuredContentSchema.parse(
      itinerary.descriptionBlocks,
    ),
    itinerarySteps: structuredContentSchema.parse(itinerary.itinerarySteps),
    packingChecklist: structuredContentSchema.parse(itinerary.packingChecklist),
    attractions: itinerary.attractions,
    elevationGainM: itinerary.elevationGainM,
    priceDetails: row.priceDetails,
    paymentConditions: row.paymentConditions,
    includedItems: row.includedItems,
    excludedItems: row.excludedItems,
    includedDetails: structuredContentSchema.parse(row.includedDetails),
    excludedDetails: structuredContentSchema.parse(row.excludedDetails),
    warnings: row.warnings,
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
