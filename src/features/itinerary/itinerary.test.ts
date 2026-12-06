/**
 * @vitest-environment node
 */
import { randomUUID } from "node:crypto";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { prisma } from "@/lib/db/prisma";
import * as audit from "@/lib/audit/audit-log";
import {
  createAdminItinerarySchema,
  createItinerarySchema,
} from "./itinerary.schema";
import * as service from "./itinerary.service";

describe("itinerary management", () => {
  const suffix = randomUUID();
  const adminId = randomUUID();
  const organizerIds = [randomUUID(), randomUUID()];
  const userIds = [randomUUID(), randomUUID()];
  const itineraryIds: string[] = [];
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
        slug: `synthetic-organizer-${suffix}-${index}`,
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
    await prisma.auditLog.deleteMany({
      where: { entity: "Itinerary", entityId: { in: itineraryIds } },
    });
    await prisma.trip.deleteMany({ where: { id: { in: tripIds } } });
    await prisma.itinerary.deleteMany({ where: { id: { in: itineraryIds } } });
    await prisma.user.deleteMany({
      where: { id: { in: [adminId, ...userIds] } },
    });
    await prisma.organizer.deleteMany({ where: { id: { in: organizerIds } } });
  });

  function itineraryData(title: string) {
    return createItinerarySchema.parse({
      title,
      description: "Synthetic itinerary",
      mainDestination: "Synthetic destination",
      additionalDestinations: [],
      difficulty: "MODERATE",
      distanceKm: 12.5,
      elevationGainM: 500,
    });
  }

  it("scopes organizer reads and updates while admins retain global access", async () => {
    const firstId = await service.create(
      organizers[0],
      itineraryData(`Owned ${suffix}`),
    );
    const secondId = await service.create(
      organizers[1],
      itineraryData(`Other ${suffix}`),
    );
    itineraryIds.push(firstId, secondId);
    await service.update(organizers[0], {
      id: firstId,
      ...itineraryData(`Updated ${suffix}`),
    });
    await expect(service.detail(organizers[0], firstId)).resolves.toMatchObject(
      {
        title: `Updated ${suffix}`,
      },
    );

    const owned = await service.list(organizers[0], {
      search: suffix,
      page: 1,
      pageSize: 10,
      sortBy: "title",
      sortDirection: "asc",
    });
    expect(owned.items.map((item) => item.id)).toEqual([firstId]);
    await expect(service.detail(organizers[1], firstId)).rejects.toThrow(
      "Roteiro não encontrado",
    );
    await expect(
      service.update(organizers[1], {
        id: firstId,
        ...itineraryData(`Changed ${suffix}`),
      }),
    ).rejects.toThrow("Roteiro não encontrado");

    const all = await service.list(admin, {
      search: suffix,
      page: 1,
      pageSize: 10,
      sortBy: "title",
      sortDirection: "asc",
    });
    expect(all.items.map((item) => item.id)).toEqual([secondId, firstId]);

    const adminCreated = await service.create(
      admin,
      createAdminItinerarySchema.parse({
        ...itineraryData(`Admin-created ${suffix}`),
        organizerId: organizerIds[1],
      }),
    );
    itineraryIds.push(adminCreated);
    await expect(service.detail(admin, adminCreated)).resolves.toMatchObject({
      organizerId: organizerIds[1],
    });

    await prisma.organizer.update({
      where: { id: organizerIds[0] },
      data: { isActive: false },
    });
    try {
      await expect(
        service.list(organizers[0], {
          search: suffix,
          page: 1,
          pageSize: 10,
          sortBy: "title",
          sortDirection: "asc",
        }),
      ).rejects.toThrow("permissão");
    } finally {
      await prisma.organizer.update({
        where: { id: organizerIds[0] },
        data: { isActive: true },
      });
    }
  });

  it("invalidates approval and publication of linked trips when editing an itinerary", async () => {
    const itineraryId = await service.create(
      organizers[0],
      itineraryData(`Referenced ${suffix}`),
    );
    itineraryIds.push(itineraryId);
    const tripId = randomUUID();
    const draftId = randomUUID();
    tripIds.push(tripId, draftId);
    await prisma.trip.createMany({
      data: [
        {
          id: tripId,
          itineraryId,
          slug: `synthetic-trip-${suffix}`,
          publicationStatus: "PUBLISHED",
          reviewStatus: "APPROVED",
          reviewedById: adminId,
          reviewedAt: new Date(),
        },
        {
          id: draftId,
          itineraryId,
          slug: `synthetic-draft-${suffix}`,
          publicationStatus: "DRAFT",
          reviewStatus: "REJECTED",
          rejectionReason: "Revisar",
        },
      ],
    });

    await service.update(organizers[0], {
      id: itineraryId,
      ...itineraryData(`Changed ${suffix}`),
    });
    await expect(
      service.detail(organizers[0], itineraryId),
    ).resolves.toMatchObject({
      title: `Changed ${suffix}`,
    });
    await expect(
      prisma.trip.findUniqueOrThrow({ where: { id: tripId } }),
    ).resolves.toMatchObject({
      reviewStatus: "NOT_SUBMITTED",
      publicationStatus: "UNPUBLISHED",
      reviewedById: null,
      reviewedAt: null,
    });
    await expect(
      prisma.trip.findUniqueOrThrow({ where: { id: draftId } }),
    ).resolves.toMatchObject({
      reviewStatus: "NOT_SUBMITTED",
      publicationStatus: "DRAFT",
      rejectionReason: null,
    });
  });

  it("rolls back itinerary creation if its audit record fails", async () => {
    const data = itineraryData(`Audit failure ${suffix}`);
    const writeAudit = vi
      .spyOn(audit, "writeAuditLog")
      .mockRejectedValueOnce(new Error("synthetic audit failure"));
    try {
      await expect(service.create(organizers[0], data)).rejects.toThrow(
        "synthetic audit failure",
      );
      expect(
        await prisma.itinerary.count({ where: { title: data.title } }),
      ).toBe(0);
    } finally {
      writeAudit.mockRestore();
    }
  });
});
