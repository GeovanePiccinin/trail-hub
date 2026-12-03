import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({ actor: vi.fn() }));
vi.mock("@/lib/auth/get-authenticated-user", async () => {
  const actual = await import("@/lib/auth/authorization");
  return { ...actual, requireAuthenticatedActor: mocks.actor };
});

import {
  activateOrganizerAction,
  createOrganizerAction,
  getOrganizers,
  updateOrganizerAction,
} from "./organizer.actions";
import { AuthenticationError } from "@/lib/auth/authorization";

describe("organizer actions", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("rejects direct anonymous calls", async () => {
    mocks.actor.mockRejectedValue(new AuthenticationError());
    await expect(getOrganizers({})).rejects.toThrow("não autenticado");
    await expect(createOrganizerAction({ name: "Grupo" })).rejects.toThrow(
      "não autenticado",
    );
    await expect(
      updateOrganizerAction({ id: "1", name: "Grupo" }),
    ).rejects.toThrow("não autenticado");
    await expect(activateOrganizerAction({ id: "1" })).rejects.toThrow(
      "não autenticado",
    );
  });

  it("rejects organizer role and privileged fields", async () => {
    mocks.actor.mockResolvedValue({ id: "user", role: "ORGANIZER" });
    await expect(getOrganizers({})).rejects.toThrow("permissão");
    mocks.actor.mockResolvedValue({ id: "admin", role: "ADMIN" });
    await expect(
      createOrganizerAction({ name: "Grupo", isActive: true }),
    ).rejects.toThrow("inválidos");
  });
});
