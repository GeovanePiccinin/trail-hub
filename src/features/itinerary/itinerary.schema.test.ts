import { describe, expect, it } from "vitest";
import {
  createAdminItinerarySchema,
  createItinerarySchema,
} from "./itinerary.schema";
import { itineraryListQuerySchema } from "./itinerary.query";

describe("itinerary contracts", () => {
  it("normalizes optional values and destination lines", () => {
    expect(
      createItinerarySchema.parse({
        title: "  Travessia  ",
        description: "",
        mainDestination: "  Serra  ",
        additionalDestinations: " Vale A \n\n Vale B ",
        activityType: "",
        difficulty: "MODERATE",
        difficultyOriginal: "",
        distanceKm: "12,5",
        elevationGainM: "700",
      }),
    ).toMatchObject({
      title: "Travessia",
      description: null,
      mainDestination: "Serra",
      additionalDestinations: ["Vale A", "Vale B"],
      activityType: null,
      difficulty: "MODERATE",
      difficultyOriginal: null,
      distanceKm: 12.5,
      elevationGainM: 700,
    });
  });

  it("rejects invalid measurements and privileged ownership fields", () => {
    const valid = {
      title: "Travessia",
      difficulty: "UNCLASSIFIED",
      additionalDestinations: "",
    };

    expect(
      createItinerarySchema.safeParse({ ...valid, distanceKm: "-1" }).success,
    ).toBe(false);
    expect(
      createItinerarySchema.safeParse({ ...valid, distanceKm: "1.234" })
        .success,
    ).toBe(false);
    expect(
      createItinerarySchema.safeParse({ ...valid, elevationGainM: "1.5" })
        .success,
    ).toBe(false);
    expect(
      createItinerarySchema.safeParse({
        ...valid,
        organizerId: "another-organizer",
      }).success,
    ).toBe(false);
    expect(
      createAdminItinerarySchema.safeParse({
        ...valid,
        organizerId: "organizer-id",
      }).success,
    ).toBe(true);
    expect(createAdminItinerarySchema.safeParse(valid).success).toBe(false);
    expect(createItinerarySchema.parse({ title: "Roteiro" })).toMatchObject({
      difficulty: "UNCLASSIFIED",
      additionalDestinations: [],
    });
  });

  it("applies safe list defaults and rejects unknown query fields", () => {
    expect(itineraryListQuerySchema.parse({})).toMatchObject({
      search: "",
      page: 1,
      pageSize: 20,
      sortBy: "updatedAt",
      sortDirection: "desc",
    });
    expect(
      itineraryListQuerySchema.safeParse({ organizerId: "forged" }).success,
    ).toBe(false);
  });
});
