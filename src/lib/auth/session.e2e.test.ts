/**
 * @vitest-environment node
 */
import { randomUUID } from "node:crypto";
import argon2 from "argon2";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { prisma } from "@/lib/db/prisma";
import { setActive } from "@/features/organizer/organizer.service";
import * as accounts from "@/features/organizer-account/organizer-account.service";

const base = process.env.TEST_AUTH_BASE;
const describeServer = base ? describe : describe.skip;

describeServer("organizer session endpoint", () => {
  const organizerId = randomUUID();
  const adminId = randomUUID();
  const userIds = [randomUUID(), randomUUID()];
  const password = "synthetic-password-for-test";
  const admin = { id: adminId, role: "ADMIN" as const };

  beforeAll(async () => {
    if (!base) throw new Error("Session test server is not configured.");
    const url = new URL(base);
    if (
      !["localhost", "127.0.0.1"].includes(url.hostname) ||
      url.port !== "3108"
    ) {
      throw new Error(
        "Session test requires the dedicated local test server on port 3108.",
      );
    }
    const hash = await argon2.hash(password);
    await prisma.organizer.create({
      data: {
        id: organizerId,
        slug: organizerId,
        name: "Synthetic organizer",
        isActive: true,
        websiteUrl: "https://example.test",
      },
    });
    await prisma.user.createMany({
      data: [
        {
          id: adminId,
          name: "Synthetic admin",
          email: `${adminId}@example.test`,
          passwordHash: hash,
          role: "ADMIN",
        },
        ...userIds.map((id) => ({
          id,
          name: "Synthetic user",
          email: `${id}@example.test`,
          passwordHash: hash,
          role: "ORGANIZER" as const,
          organizerId,
        })),
      ],
    });
  }, 30_000);

  afterAll(async () => {
    await prisma.auditLog.deleteMany({
      where: {
        OR: [
          { actorId: { in: [adminId, ...userIds] } },
          { entity: "OrganizerAccount", entityId: { in: userIds } },
        ],
      },
    });
    await prisma.accountAccessLink.deleteMany({
      where: { userId: { in: userIds } },
    });
    await prisma.user.deleteMany({
      where: { id: { in: [adminId, ...userIds] } },
    });
    await prisma.organizer.deleteMany({ where: { id: organizerId } });
  });

  it("revokes both existing sessions through deactivation and reactivation", async () => {
    let addressCounter = 0;
    async function signIn(id: string, loginPassword = password) {
      const jar = new Map<string, string>();
      const absorb = (response: Response) => {
        for (const header of response.headers.getSetCookie()) {
          const pair = header.split(";", 1)[0];
          const split = pair.indexOf("=");
          if (split > 0) jar.set(pair.slice(0, split), pair.slice(split + 1));
        }
      };
      const cookie = () =>
        Array.from(jar, ([key, value]) => `${key}=${value}`).join("; ");
      const csrf = await fetch(`${base}/api/auth/csrf`);
      absorb(csrf);
      const { csrfToken } = await csrf.json();
      const response = await fetch(`${base}/api/auth/callback/credentials`, {
        method: "POST",
        headers: {
          cookie: cookie(),
          "content-type": "application/x-www-form-urlencoded",
          "x-forwarded-for": `198.51.100.${++addressCounter}`,
        },
        body: new URLSearchParams({
          csrfToken,
          email: `${id}@example.test`,
          password: loginPassword,
        }),
        redirect: "manual",
      });
      absorb(response);
      return cookie();
    }
    async function session(cookie: string) {
      const response = await fetch(`${base}/api/auth/session`, {
        headers: { cookie },
      });
      expect(response.status).toBe(200);
      return response.json();
    }
    const oldCookies = await Promise.all(userIds.map((id) => signIn(id)));
    for (const cookie of oldCookies)
      expect((await session(cookie))?.user?.id).toBeTruthy();
    const adminCookie = await signIn(adminId);
    expect((await session(adminCookie))?.user?.id).toBe(adminId);
    const adminPage = await fetch(`${base}/organizers`, {
      headers: { cookie: adminCookie },
    });
    expect(adminPage.status).toBe(200);
    expect(await adminPage.text()).toContain("Organizadores");
    await setActive(admin, organizerId, false);
    for (const cookie of oldCookies) expect(await session(cookie)).toBeNull();
    expect((await session(adminCookie))?.user?.id).toBe(adminId);
    expect(await session(await signIn(userIds[0]))).toBeNull();
    await setActive(admin, organizerId, true);
    for (const cookie of oldCookies) expect(await session(cookie)).toBeNull();
    const renewedCookie = await signIn(userIds[0]);
    expect((await session(renewedCookie))?.user?.id).toBe(userIds[0]);
    const [racingCookie] = await Promise.all([
      signIn(userIds[1]),
      setActive(admin, organizerId, false),
    ]);
    expect(await session(racingCookie)).toBeNull();
    await setActive(admin, organizerId, true);
    expect(await session(racingCookie)).toBeNull();
    const priorCookie = await signIn(userIds[1]);
    expect((await session(priorCookie))?.user?.id).toBe(userIds[1]);
    const previousUrl = process.env.NEXTAUTH_URL;
    process.env.NEXTAUTH_URL = base;
    try {
      const link = await accounts.issue(admin, userIds[1]);
      const token = new URLSearchParams(new URL(link).hash.slice(1)).get(
        "token",
      );
      if (!token) throw new Error("Synthetic recovery token missing.");
      const newPassword = "another-synthetic-password";
      await accounts.consume(token, newPassword);
      expect(await session(priorCookie)).toBeNull();
      expect(await session(await signIn(userIds[1]))).toBeNull();
      expect(
        (await session(await signIn(userIds[1], newPassword)))?.user?.id,
      ).toBe(userIds[1]);
    } finally {
      if (previousUrl === undefined) delete process.env.NEXTAUTH_URL;
      else process.env.NEXTAUTH_URL = previousUrl;
    }
  }, 60_000);
});
