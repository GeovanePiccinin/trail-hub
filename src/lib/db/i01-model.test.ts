/**
 * @vitest-environment node
 */

import { randomUUID } from "node:crypto";
import { describe, expect, it } from "vitest";

import type { Prisma } from "@/generated/prisma/client";
import { prisma } from "@/lib/db/prisma";

async function inRolledBackTransaction(
  callback: (transaction: Prisma.TransactionClient) => Promise<void>,
): Promise<void> {
  const rollback = new Error("Rollback test data");

  await expect(
    prisma.$transaction(
      async (transaction) => {
        await callback(transaction);
        throw rollback;
      },
      { maxWait: 20_000, timeout: 20_000 },
    ),
  ).rejects.toBe(rollback);
}

async function createItinerary(transaction: Prisma.TransactionClient) {
  const organizer = await transaction.organizer.create({
    data: { name: "Organizer", slug: randomUUID() },
  });

  return transaction.itinerary.create({
    data: {
      title: "Itinerary",
      organizerId: organizer.id,
    },
  });
}

describe("I01 data integrity", () => {
  it("allows drafts with unknown dates and price", async () => {
    await inRolledBackTransaction(async (transaction) => {
      const itinerary = await createItinerary(transaction);
      const admin = await transaction.user.create({
        data: {
          name: "Admin",
          email: `${randomUUID()}@example.test`,
          passwordHash: "synthetic-hash",
          role: "ADMIN",
        },
      });
      const organizerUser = await transaction.user.create({
        data: {
          name: "Organizer user",
          email: `${randomUUID()}@example.test`,
          passwordHash: "synthetic-hash",
          role: "ORGANIZER",
          organizerId: itinerary.organizerId,
        },
      });
      const trip = await transaction.trip.create({
        data: { itineraryId: itinerary.id, slug: randomUUID() },
      });

      expect(admin.organizerId).toBeNull();
      expect(organizerUser.organizerId).toBe(itinerary.organizerId);
      expect(trip).toMatchObject({
        startDate: null,
        endDate: null,
        basePrice: null,
        publicationStatus: "DRAFT",
        reviewStatus: "NOT_SUBMITTED",
      });
    });
  }, 45_000);

  it.each([
    ["ORGANIZER", false],
    ["ADMIN", true],
  ] as const)(
    "rejects role %s with organizer linkage set to %s",
    async (role, linked) => {
      await inRolledBackTransaction(async (transaction) => {
        const organizer = await transaction.organizer.create({
          data: { name: "Organizer", slug: randomUUID() },
        });

        await expect(
          transaction.user.create({
            data: {
              name: "User",
              email: `${randomUUID()}@example.test`,
              passwordHash: "synthetic-hash",
              role,
              ...(linked ? { organizerId: organizer.id } : {}),
            },
          }),
        ).rejects.toThrow();
      });
    },
    45_000,
  );

  it.each([
    ["price", { basePrice: -1 }],
    ["remaining spots", { remainingSpots: -1 }],
    [
      "reversed dates",
      {
        startDate: new Date("2026-12-03T00:00:00.000Z"),
        endDate: new Date("2026-12-02T00:00:00.000Z"),
      },
    ],
  ] satisfies Array<[string, Prisma.TripUpdateInput]>)(
    "rejects invalid %s",
    async (_name, update) => {
      await inRolledBackTransaction(async (transaction) => {
        const itinerary = await createItinerary(transaction);
        const trip = await transaction.trip.create({
          data: { itineraryId: itinerary.id, slug: randomUUID() },
        });

        await expect(
          transaction.trip.update({ where: { id: trip.id }, data: update }),
        ).rejects.toThrow();
      });
    },
    45_000,
  );

  it.each([
    ["distance", { distanceKm: -1 }],
    ["elevation gain", { elevationGainM: -1 }],
  ] satisfies Array<[string, Prisma.ItineraryUpdateInput]>)(
    "rejects negative %s",
    async (_name, update) => {
      await inRolledBackTransaction(async (transaction) => {
        const itinerary = await createItinerary(transaction);

        await expect(
          transaction.itinerary.update({
            where: { id: itinerary.id },
            data: update,
          }),
        ).rejects.toThrow();
      });
    },
    45_000,
  );

  it("prevents deleting an itinerary with trips", async () => {
    await inRolledBackTransaction(async (transaction) => {
      const itinerary = await createItinerary(transaction);
      await transaction.trip.create({
        data: { itineraryId: itinerary.id, slug: randomUUID() },
      });

      await expect(
        transaction.itinerary.delete({ where: { id: itinerary.id } }),
      ).rejects.toThrow();
    });
  }, 45_000);
});
