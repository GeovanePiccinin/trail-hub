import { describe, expect, it } from "vitest";

import { createOrganizerSchema } from "./organizer.schema";
import { createOrganizerSlug } from "./organizer.service";

describe("organizer input", () => {
  it("normalizes optional contacts and rejects invalid input", () => {
    expect(
      createOrganizerSchema.parse({
        name: "  Serra  ",
        whatsapp: " +55 (31) 99999-9999 ",
        instagramUrl: "",
        websiteUrl: " https://example.test ",
        description: "",
      }),
    ).toMatchObject({
      name: "Serra",
      whatsapp: "+5531999999999",
      instagramUrl: null,
      websiteUrl: "https://example.test",
      description: null,
    });
    expect(createOrganizerSchema.safeParse({ name: "" }).success).toBe(false);
    expect(
      createOrganizerSchema.safeParse({
        name: "Serra",
        websiteUrl: "javascript:alert(1)",
      }).success,
    ).toBe(false);
    expect(
      createOrganizerSchema.safeParse({ name: "Serra", isActive: true })
        .success,
    ).toBe(false);
  });

  it("normalizes slug names and uses a fallback", () => {
    expect(createOrganizerSlug("Trilhas da Serra")).toBe("trilhas-da-serra");
    expect(createOrganizerSlug("Expedição Ágil")).toBe("expedicao-agil");
    expect(createOrganizerSlug("山")).toBe("organizador");
  });
});
