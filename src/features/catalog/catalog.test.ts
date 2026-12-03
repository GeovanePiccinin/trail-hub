/**
 * @vitest-environment node
 */
import { randomUUID } from "node:crypto";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { prisma } from "@/lib/db/prisma";
import { catalogQuerySchema } from "./catalog.query";
import * as repository from "./catalog.repository";

describe("public catalog", () => {
  const suffix = randomUUID().slice(0, 8);
  const organizerId = randomUUID();
  const inactiveOrganizerId = randomUUID();
  const organizerSlug = `catalog-${suffix}`;
  const future = new Date(Date.now() + 30 * 86_400_000);
  const base = {
    isActive: true,
    publicationStatus: "PUBLISHED" as const,
    reviewStatus: "APPROVED" as const,
    occurrenceStatus: "SCHEDULED" as const,
    departureAt: future,
    availabilityStatus: "AVAILABLE" as const,
  };
  const imageId = randomUUID();
  const hiddenImageId = randomUUID();

  const parse = (input: Record<string, string> = {}) =>
    catalogQuerySchema.parse(input);
  const slugs = async (input: Record<string, string> = {}) =>
    (await repository.listEligible(parse(input), organizerSlug)).items.map(
      (item) => item.slug,
    );

  async function createTrip(
    key: string,
    overrides: Record<string, unknown> = {},
    organizer = organizerId,
  ) {
    const itinerary = await prisma.itinerary.create({
      data: { organizerId: organizer, title: `Trilha ${key} ${suffix}` },
    });
    return prisma.trip.create({
      data: {
        itineraryId: itinerary.id,
        slug: `${key}-${suffix}`,
        sourceReference: "interno",
        ...base,
        ...overrides,
      },
    });
  }

  beforeAll(async () => {
    await prisma.organizer.createMany({
      data: [
        {
          id: organizerId,
          name: "Org catálogo",
          slug: organizerSlug,
          isActive: true,
        },
        {
          id: inactiveOrganizerId,
          name: "Org inativa",
          slug: `inactive-${suffix}`,
          isActive: false,
        },
      ],
    });
    const ok = await createTrip("ok", { basePrice: 100 });
    await createTrip("soldout", {
      availabilityStatus: "SOLD_OUT",
      basePrice: 300,
    });
    await createTrip("draft", { publicationStatus: "DRAFT" });
    await createTrip("pending", { reviewStatus: "PENDING" });
    await createTrip("cancelled", { occurrenceStatus: "CANCELLED" });
    await createTrip("inactive", { isActive: false });
    await createTrip("past", {
      departureAt: new Date(Date.now() - 86_400_000),
    });
    await createTrip("orginactive", {}, inactiveOrganizerId);
    const hidden = await createTrip("hiddenimg", {
      publicationStatus: "DRAFT",
    });
    await prisma.tripImage.createMany({
      data: [
        {
          id: imageId,
          tripId: ok.id,
          storageKey: `catalog-${suffix}-a.png`,
          contentType: "image/png",
          size: 1,
          position: 0,
        },
        {
          id: hiddenImageId,
          tripId: hidden.id,
          storageKey: `catalog-${suffix}-b.png`,
          contentType: "image/png",
          size: 1,
          position: 0,
        },
      ],
    });
  });

  afterAll(async () => {
    const itineraries = await prisma.itinerary.findMany({
      where: { organizerId: { in: [organizerId, inactiveOrganizerId] } },
      select: { id: true },
    });
    const ids = itineraries.map((item) => item.id);
    await prisma.trip.deleteMany({ where: { itineraryId: { in: ids } } });
    await prisma.itinerary.deleteMany({ where: { id: { in: ids } } });
    await prisma.organizer.deleteMany({
      where: { id: { in: [organizerId, inactiveOrganizerId] } },
    });
  });

  it("lists only published, approved, scheduled, future trips of active organizers", async () => {
    expect((await slugs()).sort()).toEqual(
      [`ok-${suffix}`, `soldout-${suffix}`].sort(),
    );
  });

  it("shows sold out trips unless the filter hides them", async () => {
    expect(await slugs({ hideSoldOut: "1" })).toEqual([`ok-${suffix}`]);
  });

  it("filters by price ceiling and sorts by price", async () => {
    expect(await slugs({ maxPrice: "150" })).toEqual([`ok-${suffix}`]);
    expect(await slugs({ sort: "price" })).toEqual([
      `ok-${suffix}`,
      `soldout-${suffix}`,
    ]);
  });

  it("does not expose internal fields or ineligible trips", async () => {
    const detail = await repository.findEligibleBySlug(`ok-${suffix}`);
    expect(detail).not.toBeNull();
    expect(JSON.stringify(detail)).not.toContain("interno");
    expect(await repository.findEligibleBySlug(`draft-${suffix}`)).toBeNull();
    expect(
      await repository.findActiveOrganizer(`inactive-${suffix}`),
    ).toBeNull();
  });

  it("serves images only from eligible trips", async () => {
    expect(await repository.findEligibleImage(imageId)).not.toBeNull();
    expect(await repository.findEligibleImage(hiddenImageId)).toBeNull();
  });
});
