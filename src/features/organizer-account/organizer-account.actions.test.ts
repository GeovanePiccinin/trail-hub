import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({ actor: vi.fn() }));
vi.mock("@/lib/auth/get-authenticated-user", async () => {
  const actual = await import("@/lib/auth/authorization");
  return { ...actual, requireAuthenticatedActor: mocks.actor };
});

import { AuthenticationError } from "@/lib/auth/authorization";
import {
  createAccountAction,
  getAccounts,
  issueAccountLinkAction,
  updateAccountAction,
} from "./organizer-account.actions";

describe("organizer account actions", () => {
  beforeEach(() => vi.clearAllMocks());
  it("rejects anonymous and organizer calls and forged fields", async () => {
    mocks.actor.mockRejectedValue(new AuthenticationError());
    await expect(getAccounts({})).rejects.toThrow("não autenticado");
    await expect(issueAccountLinkAction({ id: "id" })).rejects.toThrow(
      "não autenticado",
    );
    mocks.actor.mockResolvedValue({ id: "organizer", role: "ORGANIZER" });
    await expect(getAccounts({})).rejects.toThrow("permissão");
    mocks.actor.mockResolvedValue({ id: "admin", role: "ADMIN" });
    await expect(
      createAccountAction({
        name: "Pessoa",
        email: "person@example.test",
        organizerId: "id",
        role: "ADMIN",
      }),
    ).rejects.toThrow("inválidos");
    await expect(
      updateAccountAction({
        id: "id",
        name: "Pessoa",
        email: "person@example.test",
        organizerId: "other",
      }),
    ).rejects.toThrow("inválidos");
  });
});
