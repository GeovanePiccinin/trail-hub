import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  actor: vi.fn(),
  create: vi.fn(),
  detail: vi.fn(),
  list: vi.fn(),
  organizerOptions: vi.fn(),
  update: vi.fn(),
}));

vi.mock("@/lib/auth/get-authenticated-user", async () => {
  const actual = await import("@/lib/auth/authorization");
  return { ...actual, requireAuthenticatedActor: mocks.actor };
});

vi.mock("./itinerary.service", () => ({
  create: mocks.create,
  detail: mocks.detail,
  list: mocks.list,
  organizerOptions: mocks.organizerOptions,
  update: mocks.update,
}));

import { AuthenticationError } from "@/lib/auth/authorization";
import {
  createItineraryAction,
  getItineraries,
  getItineraryOrganizerOptions,
} from "./itinerary.actions";

describe("itinerary actions", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("requires authentication and rejects organizer ownership fields", async () => {
    mocks.actor.mockRejectedValue(new AuthenticationError());
    await expect(getItineraries({})).rejects.toThrow("não autenticado");

    mocks.actor.mockResolvedValue({ id: "organizer-user", role: "ORGANIZER" });
    await expect(
      createItineraryAction({
        title: "Roteiro",
        additionalDestinations: [],
        difficulty: "UNCLASSIFIED",
        organizerId: "another-organizer",
      }),
    ).rejects.toThrow("inválidos");
    expect(mocks.create).not.toHaveBeenCalled();
  });

  it("allows organizer selection only through the admin action", async () => {
    mocks.actor.mockResolvedValue({ id: "admin-user", role: "ADMIN" });
    mocks.create.mockResolvedValue("itinerary-id");
    const result = await createItineraryAction({
      title: "Roteiro",
      additionalDestinations: [],
      difficulty: "UNCLASSIFIED",
      organizerId: "organizer-id",
    });

    expect(result).toBe("itinerary-id");
    expect(mocks.create).toHaveBeenCalledWith(
      { id: "admin-user", role: "ADMIN" },
      expect.objectContaining({ organizerId: "organizer-id" }),
    );

    await expect(getItineraryOrganizerOptions()).resolves.toBeUndefined();
    expect(mocks.organizerOptions).toHaveBeenCalledWith({
      id: "admin-user",
      role: "ADMIN",
    });
  });
});
