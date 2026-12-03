import { describe, expect, it } from "vitest";

import { isSessionValid } from "./session-policy";

describe("session policy", () => {
  const organizer = {
    role: "ORGANIZER" as const,
    isActive: true,
    sessionVersion: 4,
    organizerId: "org-1",
    organizer: { isActive: true, sessionVersion: 3 },
  };

  it("accepts only the current active organizer session", () => {
    const token = {
      organizerId: "org-1",
      organizerSessionVersion: 3,
      userSessionVersion: 4,
    };
    expect(isSessionValid(organizer, token)).toBe(true);
    expect(isSessionValid(organizer, {})).toBe(false);
    expect(isSessionValid(organizer, { ...token, userSessionVersion: 3 })).toBe(
      false,
    );
    expect(
      isSessionValid(organizer, { ...token, organizerSessionVersion: 2 }),
    ).toBe(false);
    expect(isSessionValid(organizer, { ...token, organizerId: "org-2" })).toBe(
      false,
    );
    expect(isSessionValid({ ...organizer, isActive: false }, token)).toBe(
      false,
    );
    expect(
      isSessionValid(
        {
          ...organizer,
          organizer: { ...organizer.organizer, isActive: false },
        },
        token,
      ),
    ).toBe(false);
  });

  it("keeps existing active administrator sessions without organizer claims", () => {
    const admin = {
      role: "ADMIN" as const,
      isActive: true,
      sessionVersion: 0,
      organizerId: null,
      organizer: null,
    };
    expect(isSessionValid(admin, {})).toBe(true);
    expect(isSessionValid({ ...admin, isActive: false }, {})).toBe(false);
    expect(
      isSessionValid(admin, {
        organizerId: "org-1",
        organizerSessionVersion: 3,
      }),
    ).toBe(false);
  });
});
