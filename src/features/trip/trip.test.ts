/**
 * @vitest-environment node
 */
import { randomUUID } from "node:crypto";
import { mkdtemp, readdir, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { prisma } from "@/lib/db/prisma";
import * as itineraryService from "@/features/itinerary/itinerary.service";
import * as guideService from "@/features/guide/guide.service";
import { createGuideSchema } from "@/features/guide/guide.schema";
import { createAdminItinerarySchema } from "@/features/itinerary/itinerary.schema";
import {
  createAdminTripSchema,
  createTripSchema,
  updateTripSchema,
} from "./trip.schema";
import * as service from "./trip.service";
import * as imageService from "./trip-image.service";
import * as reviewService from "./trip-review.service";
import { DEFAULT_REJECTION_REASON } from "./trip.query";

describe("trip management", () => {
  const suffix = randomUUID();
  const adminId = randomUUID();
  const organizerIds = [randomUUID(), randomUUID()];
  const userIds = [randomUUID(), randomUUID()];
  const tripIds: string[] = [];
  const admin = { id: adminId, role: "ADMIN" as const };
  const organizers = userIds.map((id) => ({ id, role: "ORGANIZER" as const }));

  beforeAll(async () => {
    await prisma.user.create({
      data: {
        id: adminId,
        name: "Synthetic admin",
        email: `${adminId}@example.test`,
        role: "ADMIN",
      },
    });
    await prisma.organizer.createMany({
      data: organizerIds.map((id, index) => ({
        id,
        name: `Synthetic organizer ${index}`,
        slug: `synthetic-trip-organizer-${suffix}-${index}`,
        isActive: true,
        websiteUrl: "https://example.test",
      })),
    });
    await prisma.user.createMany({
      data: userIds.map((id, index) => ({
        id,
        name: "Synthetic organizer user",
        email: `${id}@example.test`,
        role: "ORGANIZER",
        organizerId: organizerIds[index],
      })),
    });
  });

  afterAll(async () => {
    const itineraries = await prisma.itinerary.findMany({
      where: { organizerId: { in: organizerIds } },
      select: { id: true },
    });
    const itineraryIds = itineraries.map((item) => item.id);
    await prisma.auditLog.deleteMany({
      where: {
        OR: [
          { entity: "Trip", entityId: { in: tripIds } },
          { entity: "TripImage", actorId: { in: userIds } },
          { entity: "Itinerary", entityId: { in: itineraryIds } },
        ],
      },
    });
    await prisma.trip.deleteMany({
      where: { itineraryId: { in: itineraryIds } },
    });
    await prisma.itinerary.deleteMany({ where: { id: { in: itineraryIds } } });
    const guides = await prisma.guide.findMany({
      where: { organizerId: { in: organizerIds } },
      select: { id: true },
    });
    await prisma.auditLog.deleteMany({
      where: { entity: "Guide", entityId: { in: guides.map((g) => g.id) } },
    });
    await prisma.guide.deleteMany({
      where: { organizerId: { in: organizerIds } },
    });
    await prisma.user.deleteMany({
      where: { id: { in: [adminId, ...userIds] } },
    });
    await prisma.organizer.deleteMany({ where: { id: { in: organizerIds } } });
  });

  const query = {
    search: "",
    page: 1,
    pageSize: 50,
    sortBy: "createdAt" as const,
    sortDirection: "asc" as const,
  };

  it("creates a trip with a new itinerary and scopes access by organization", async () => {
    const tripId = await service.create(
      organizers[0],
      createTripSchema.parse({
        startDate: "2027-03-10",
        basePrice: "250",
        newItinerary: { title: `Inline ${suffix}`, difficulty: "MODERATE" },
      }),
    );
    tripIds.push(tripId);

    const trip = await service.detail(organizers[0], tripId);
    expect(trip).toMatchObject({
      publicationStatus: "DRAFT",
      startDate: "2027-03-10",
      basePrice: 250,
      itinerary: { title: `Inline ${suffix}`, organizerId: organizerIds[0] },
    });
    await expect(
      itineraryService.detail(organizers[0], trip.itineraryId),
    ).resolves.toMatchObject({ title: `Inline ${suffix}` });

    await expect(service.detail(organizers[1], tripId)).rejects.toThrow(
      "Passeio não encontrado",
    );
    await expect(
      service.update(organizers[1], updateTripSchema.parse({ id: tripId })),
    ).rejects.toThrow("Passeio não encontrado");
    await expect(
      service.create(
        organizers[1],
        createTripSchema.parse({ itineraryId: trip.itineraryId }),
      ),
    ).rejects.toThrow("Roteiro não encontrado");

    const own = await service.list(organizers[1], query);
    expect(own.items.map((item) => item.id)).not.toContain(tripId);
    const all = await service.list(admin, { ...query, search: suffix });
    expect(all.items.map((item) => item.id)).toEqual([tripId]);
    await expect(
      service.itineraryOptions(organizers[1]),
    ).resolves.not.toContainEqual(
      expect.objectContaining({ id: trip.itineraryId }),
    );
  });

  it("reuses an itinerary, generates unique slugs and updates the trip", async () => {
    const itineraryId = await itineraryService.create(
      admin,
      createAdminItinerarySchema.parse({
        title: `Existing ${suffix}`,
        organizerId: organizerIds[1],
      }),
    );
    const input = createTripSchema.parse({
      itineraryId,
      startDate: "2027-04-01",
    });
    const first = await service.create(organizers[1], input);
    const second = await service.create(organizers[1], input);
    tripIds.push(first, second);

    const [a, b] = await Promise.all([
      service.detail(organizers[1], first),
      service.detail(organizers[1], second),
    ]);
    expect(a.slug).not.toBe(b.slug);

    await service.update(
      admin,
      updateTripSchema.parse({
        id: first,
        startDate: "2027-04-02",
        availabilityStatus: "LAST_SPOTS",
        remainingSpots: 3,
        departureAt: "2027-04-02T06:30",
        stops: [
          { type: "DROPOFF", name: "Praça", time: "18:00" },
          { type: "BOARDING", name: "Terminal JK", time: "06:00" },
        ],
      }),
    );
    await expect(service.detail(admin, first)).resolves.toMatchObject({
      startDate: "2027-04-02",
      availabilityStatus: "LAST_SPOTS",
      remainingSpots: 3,
      departureAt: "2027-04-02T06:30",
      stops: [
        { type: "DROPOFF", name: "Praça", time: "18:00", notes: null },
        { type: "BOARDING", name: "Terminal JK", time: "06:00", notes: null },
      ],
      itineraryId,
    });
    await itineraryService.update(organizers[1], {
      id: itineraryId,
      ...createTripItineraryData(),
    });

    expect(
      createAdminTripSchema.safeParse({ newItinerary: { title: "No owner" } })
        .success,
    ).toBe(false);
  });

  it("links guides of the same organization only", async () => {
    const own = await guideService.create(
      organizers[0],
      createGuideSchema.parse({ name: "Guia A", email: "a@example.test" }),
    );
    const foreign = await guideService.create(
      organizers[1],
      createGuideSchema.parse({ name: "Guia B" }),
    );
    const ownOptions = await guideService.options(organizers[0]);
    expect(ownOptions.map((guide) => guide.id)).toEqual([own]);

    const tripId = await service.create(
      organizers[0],
      createTripSchema.parse({
        guideIds: [own],
        newItinerary: { title: `Guides ${suffix}` },
      }),
    );
    tripIds.push(tripId);
    await expect(service.detail(organizers[0], tripId)).resolves.toMatchObject({
      guides: [{ id: own, name: "Guia A" }],
    });

    await expect(
      service.update(
        organizers[0],
        updateTripSchema.parse({ id: tripId, guideIds: [foreign] }),
      ),
    ).rejects.toThrow("Guia inválido");
    await expect(guideService.detail(organizers[0], foreign)).rejects.toThrow(
      "Guia não encontrado",
    );
  });

  it("runs the review and publication workflow", async () => {
    const tripId = await service.create(
      organizers[0],
      createTripSchema.parse({ newItinerary: { title: `Review ${suffix}` } }),
    );
    tripIds.push(tripId);

    await expect(reviewService.submit(organizers[0], tripId)).rejects.toThrow(
      "data de início",
    );
    await service.update(
      organizers[0],
      updateTripSchema.parse({ id: tripId, startDate: "2027-01-10" }),
    );
    await reviewService.submit(organizers[0], tripId);
    await expect(reviewService.submit(organizers[0], tripId)).rejects.toThrow(
      "não pode ser enviado",
    );
    await expect(
      reviewService.approve(organizers[0], tripId),
    ).rejects.toThrow();
    await expect(
      reviewService.publish(organizers[0], tripId),
    ).rejects.toThrow();
    await expect(
      reviewService.reject(organizers[1], tripId, "x"),
    ).rejects.toThrow();

    await reviewService.reject(admin, tripId, "");
    await expect(service.detail(organizers[0], tripId)).resolves.toMatchObject({
      reviewStatus: "REJECTED",
      rejectionReason: DEFAULT_REJECTION_REASON,
    });
    await expect(reviewService.attentionCount(organizers[0])).resolves.toBe(1);

    await service.update(
      organizers[0],
      updateTripSchema.parse({ id: tripId, startDate: "2027-01-11" }),
    );
    await expect(service.detail(organizers[0], tripId)).resolves.toMatchObject({
      reviewStatus: "NOT_SUBMITTED",
      rejectionReason: null,
    });

    await reviewService.submit(organizers[0], tripId);
    await reviewService.approve(admin, tripId);
    await reviewService.publish(admin, tripId);
    await expect(service.detail(organizers[0], tripId)).resolves.toMatchObject({
      reviewStatus: "APPROVED",
      publicationStatus: "PUBLISHED",
    });

    await service.update(
      organizers[0],
      updateTripSchema.parse({ id: tripId, startDate: "2027-01-12" }),
    );
    await expect(service.detail(organizers[0], tripId)).resolves.toMatchObject({
      reviewStatus: "NOT_SUBMITTED",
      publicationStatus: "UNPUBLISHED",
    });

    await reviewService.publish(admin, tripId);
    await reviewService.unpublish(admin, tripId);
    await expect(service.detail(admin, tripId)).resolves.toMatchObject({
      publicationStatus: "UNPUBLISHED",
    });
  });

  it("stores trip images with validation, cover handling and scoping", async () => {
    const storageDir = await mkdtemp(path.join(tmpdir(), "trip-images-"));
    process.env.STORAGE_LOCAL_DIR = storageDir;
    try {
      const tripId = await service.create(
        organizers[0],
        createTripSchema.parse({ newItinerary: { title: `Images ${suffix}` } }),
      );
      tripIds.push(tripId);
      const png = Buffer.concat([
        Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
        Buffer.alloc(16),
      ]);

      await expect(
        imageService.upload(
          organizers[0],
          tripId,
          Buffer.from("not an image"),
          null,
        ),
      ).rejects.toThrow("JPEG, PNG ou WebP");
      await expect(
        imageService.upload(organizers[1], tripId, png, null),
      ).rejects.toThrow("Passeio não encontrado");

      const first = await imageService.upload(
        organizers[0],
        tripId,
        png,
        "Vista",
      );
      const second = await imageService.upload(
        organizers[0],
        tripId,
        png,
        null,
      );
      expect(first.isCover).toBe(true);
      expect(second.isCover).toBe(false);
      expect((await readdir(storageDir)).length).toBe(2);

      await expect(
        imageService.file(organizers[1], first.id),
      ).resolves.toBeNull();
      await expect(
        imageService.file(organizers[0], first.id),
      ).resolves.toMatchObject({
        contentType: "image/png",
      });

      await imageService.remove(organizers[0], first.id);
      const remaining = await imageService.list(organizers[0], tripId);
      expect(remaining).toEqual([{ id: second.id, alt: null, isCover: true }]);
      expect((await readdir(storageDir)).length).toBe(1);
    } finally {
      delete process.env.STORAGE_LOCAL_DIR;
      await rm(storageDir, { recursive: true, force: true });
    }
  });

  it("persists reusable itinerary content and trip-specific details", async () => {
    const tripId = await service.create(
      organizers[0],
      createTripSchema.parse({
        newItinerary: {
          title: `Structured ${suffix}`,
          descriptionBlocks: [
            { title: "Visão geral", text: "Descrição do passeio." },
          ],
          itinerarySteps: [{ title: "Manhã", text: "Saída para a trilha." }],
          packingChecklist: [{ title: "Água", text: "Levar dois litros." }],
        },
        includedDetails: [{ title: "Transporte", text: "Van executiva." }],
        excludedDetails: [
          { title: "Alimentação", text: "Por conta do viajante." },
        ],
        warnings: "Confira a previsão do tempo.",
      }),
    );
    tripIds.push(tripId);
    const trip = await service.detail(organizers[0], tripId);
    expect(trip).toMatchObject({
      includedDetails: [{ title: "Transporte", text: "Van executiva." }],
      excludedDetails: [
        { title: "Alimentação", text: "Por conta do viajante." },
      ],
      warnings: "Confira a previsão do tempo.",
    });
    expect(
      await itineraryService.detail(organizers[0], trip.itineraryId),
    ).toMatchObject({
      descriptionBlocks: [
        { title: "Visão geral", text: "Descrição do passeio." },
      ],
      itinerarySteps: [{ title: "Manhã", text: "Saída para a trilha." }],
      packingChecklist: [{ title: "Água", text: "Levar dois litros." }],
    });
    expect(
      createTripSchema.safeParse({
        newItinerary: {
          title: "Roteiro",
          itinerarySteps: [{ title: "Sem descrição", text: "" }],
        },
      }).success,
    ).toBe(false);
  });
});

function createTripItineraryData() {
  return {
    title: "Changed",
    description: null,
    descriptionBlocks: [],
    itinerarySteps: [],
    packingChecklist: [],
    mainDestination: null,
    additionalDestinations: [],
    attractions: [],
    activityType: null,
    difficulty: "UNCLASSIFIED" as const,
    difficultyOriginal: null,
    distanceKm: null,
    elevationGainM: null,
  };
}
