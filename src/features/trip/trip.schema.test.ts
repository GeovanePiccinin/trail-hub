import { describe, expect, it } from "vitest";
import {
  createAdminTripSchema,
  createTripSchema,
  updateTripSchema,
} from "./trip.schema";
import { createTripSlugBase } from "./trip.slug";
import { loadTripCatalog } from "./trip-catalog";

describe("trip contracts", () => {
  it("requires exactly one itinerary choice and rejects ownership fields", () => {
    expect(createTripSchema.safeParse({}).success).toBe(false);
    expect(createTripSchema.safeParse({ itineraryId: "i1" }).success).toBe(
      true,
    );
    expect(
      createTripSchema.safeParse({
        itineraryId: "i1",
        newItinerary: { title: "Roteiro" },
      }).success,
    ).toBe(false);
    expect(
      createTripSchema.safeParse({ newItinerary: { title: "Roteiro" } })
        .success,
    ).toBe(true);
    expect(
      createTripSchema.safeParse({
        newItinerary: { title: "Roteiro", organizerId: "forged" },
      }).success,
    ).toBe(false);
    expect(
      createAdminTripSchema.safeParse({ newItinerary: { title: "Roteiro" } })
        .success,
    ).toBe(false);
    expect(
      createTripSchema.safeParse({ itineraryId: "i1", isActive: false })
        .success,
    ).toBe(false);
  });

  it("normalizes values and validates dates", () => {
    expect(
      updateTripSchema.parse({
        id: "t1",
        startDate: "2027-01-10",
        endDate: "2027-01-12",
        format: "",
        basePrice: "199,90",
        remainingSpots: "4",
      }),
    ).toMatchObject({
      format: null,
      basePrice: 199.9,
      remainingSpots: 4,
      availabilityStatus: "UNKNOWN",
    });

    for (const invalid of [
      { startDate: "2027-02-30" },
      { endDate: "2027-01-12" },
      { startDate: "2027-01-12", endDate: "2027-01-10" },
      { basePrice: "-1" },
      { remainingSpots: "1.5" },
    ]) {
      expect(updateTripSchema.safeParse({ id: "t1", ...invalid }).success).toBe(
        false,
      );
    }
  });

  it("normalizes item chips and loads the runtime catalog", async () => {
    expect(
      updateTripSchema.parse({
        id: "t1",
        includedItems: [" Transporte ", "transporte", "", "Seguro"],
      }).includedItems,
    ).toEqual(["Transporte", "Seguro"]);
    expect(updateTripSchema.parse({ id: "t1" }).excludedItems).toEqual([]);

    const catalog = await loadTripCatalog();
    expect(catalog.includedItems).toContain("Transporte");
    expect(catalog.stops.length).toBeGreaterThan(0);
  });

  it("builds stable slugs", () => {
    expect(
      createTripSlugBase("Travessia Pedra da Gávea", new Date("2027-01-10")),
    ).toBe("travessia-pedra-da-gavea-2027-01-10");
    expect(createTripSlugBase("???", null)).toBe("passeio-sem-data");
  });
});
