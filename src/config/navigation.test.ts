import { describe, expect, it } from "vitest";
import { getNavigationItems } from "./navigation";

describe("role-aware navigation", () => {
  it("shows itinerary management to organizers and hides admin-only links", () => {
    const organizerLinks = getNavigationItems("ORGANIZER").map(
      (item) => item.href,
    );
    expect(organizerLinks).toContain("/itineraries");
    expect(organizerLinks).toContain("/trips");
    expect(organizerLinks).not.toContain("/organizers");
    expect(organizerLinks).not.toContain("/organizer-accounts");
    expect(organizerLinks).not.toContain("/appearance");
    expect(organizerLinks).not.toContain("/example-items");
  });

  it("keeps all navigation links for administrators", () => {
    expect(getNavigationItems("ADMIN").map((item) => item.href)).toEqual([
      "/dashboard",
      "/example-items",
      "/organizers",
      "/organizer-accounts",
      "/appearance",
      "/itineraries",
      "/guides",
      "/trips",
      "/reviews",
    ]);
  });
});
