import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  actor: vi.fn(),
  createCustomPalette: vi.fn(),
  saveSelection: vi.fn(),
}));

vi.mock("@/lib/auth/get-authenticated-user", async () => {
  const actual = await import("@/lib/auth/authorization");
  return { ...actual, requireAuthenticatedActor: mocks.actor };
});
vi.mock("./site-appearance.repository", () => ({
  createCustomPalette: mocks.createCustomPalette,
  getActiveSelection: vi.fn(),
  getCustomPalette: vi.fn(),
  listCustomPalettes: vi.fn(),
  saveSelection: mocks.saveSelection,
}));

import {
  createSitePaletteAction,
  saveSitePaletteAction,
} from "./site-appearance.actions";
import { AuthenticationError } from "@/lib/auth/authorization";

const tokens = {
  background: "#f5eee4",
  foreground: "#2c2520",
  surface: "#fffaf2",
  surfaceForeground: "#2c2520",
  heading: "#9a3309",
  primary: "#b7410e",
  primaryForeground: "#ffffff",
  secondary: "#9aa992",
  secondaryForeground: "#263126",
  accent: "#40e0d0",
  accentForeground: "#103b37",
  muted: "#d2b48c",
  mutedForeground: "#3c3125",
  border: "#c8b9a2",
  ring: "#b7410e",
};

describe("site appearance actions", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("restricts palette changes to authenticated admins", async () => {
    mocks.actor.mockRejectedValue(new AuthenticationError());
    await expect(
      saveSitePaletteAction({ kind: "preset", palette: "RUST" }),
    ).rejects.toThrow("não autenticado");

    mocks.actor.mockResolvedValue({ id: "organizer", role: "ORGANIZER" });
    await expect(
      saveSitePaletteAction({ kind: "preset", palette: "RUST" }),
    ).rejects.toThrow("permissão");
    await expect(
      createSitePaletteAction({ name: "Nova", tokens }),
    ).rejects.toThrow("permissão");
    expect(mocks.saveSelection).not.toHaveBeenCalled();
    expect(mocks.createCustomPalette).not.toHaveBeenCalled();
  });

  it("validates selections and custom palette colors", async () => {
    mocks.actor.mockResolvedValue({ id: "admin", role: "ADMIN" });

    await expect(
      saveSitePaletteAction({ kind: "preset", palette: "custom-css" }),
    ).rejects.toThrow("inválidos");
    await expect(
      createSitePaletteAction({
        name: "Nova",
        tokens: { ...tokens, primary: "red" },
      }),
    ).rejects.toThrow("inválidos");
    expect(mocks.saveSelection).not.toHaveBeenCalled();
    expect(mocks.createCustomPalette).not.toHaveBeenCalled();
  });

  it("saves a preset selection for an admin", async () => {
    mocks.actor.mockResolvedValue({ id: "admin", role: "ADMIN" });

    await expect(
      saveSitePaletteAction({ kind: "preset", palette: "BLUE" }),
    ).resolves.toBeUndefined();
    expect(mocks.saveSelection).toHaveBeenCalledWith("admin", {
      kind: "preset",
      palette: "BLUE",
    });
  });
});
