import { describe, expect, it } from "vitest";
import {
  createAccountSchema,
  updateAccountSchema,
  consumeLinkSchema,
} from "./organizer-account.schema";

describe("organizer account contracts", () => {
  it("normalizes e-mail and rejects privileged fields", () => {
    expect(
      createAccountSchema.parse({
        name: "  Pessoa  ",
        email: "  USER@Example.Test ",
        organizerId: "org",
      }),
    ).toEqual({
      name: "Pessoa",
      email: "user@example.test",
      organizerId: "org",
    });
    expect(
      updateAccountSchema.safeParse({
        id: "id",
        name: "Pessoa",
        email: "user@example.test",
        organizerId: "another",
      }).success,
    ).toBe(false);
  });

  it("rejects short passwords and malformed links", () => {
    expect(
      consumeLinkSchema.safeParse({ token: "invalid", password: "short" })
        .success,
    ).toBe(false);
    expect(
      consumeLinkSchema.safeParse({
        token: "a".repeat(43),
        password: "long-enough-password",
      }).success,
    ).toBe(true);
  });
});
