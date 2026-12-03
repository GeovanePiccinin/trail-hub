/**
 * @vitest-environment node
 */
import { randomUUID, createHash } from "node:crypto";
import argon2 from "argon2";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { prisma } from "@/lib/db/prisma";
import * as audit from "@/lib/audit/audit-log";
import * as service from "./organizer-account.service";

describe("organizer account lifecycle", () => {
  const suffix = randomUUID();
  const adminId = randomUUID();
  const otherAdminId = randomUUID();
  const organizerId = randomUUID();
  const userIds: string[] = [];
  const admin = { id: adminId, role: "ADMIN" as const };
  const email = `${suffix}@example.test`;
  const password = "synthetic-password-for-testing";

  function token(link: string) {
    const value = new URLSearchParams(new URL(link).hash.slice(1)).get("token");
    if (!value) throw new Error("Missing synthetic token.");
    return value;
  }
  function hash(value: string) {
    return createHash("sha256").update(value).digest("hex");
  }
  let originalUrl: string | undefined;

  beforeAll(async () => {
    originalUrl = process.env.NEXTAUTH_URL;
    process.env.NEXTAUTH_URL = "http://127.0.0.1:3108";
    await prisma.user.createMany({
      data: [adminId, otherAdminId].map((id) => ({
        id,
        name: "Synthetic admin",
        email: `${id}@example.test`,
        passwordHash: "synthetic",
        role: "ADMIN",
      })),
    });
    await prisma.organizer.create({
      data: {
        id: organizerId,
        slug: organizerId,
        name: "Synthetic organizer",
        isActive: false,
      },
    });
  });
  afterAll(async () => {
    if (originalUrl === undefined) delete process.env.NEXTAUTH_URL;
    else process.env.NEXTAUTH_URL = originalUrl;
    await prisma.auditLog.deleteMany({
      where: {
        OR: [
          { actorId: { in: [adminId, otherAdminId] } },
          { entity: "OrganizerAccount", entityId: { in: userIds } },
        ],
      },
    });
    await prisma.accountAccessLink.deleteMany({
      where: { userId: { in: userIds } },
    });
    await prisma.user.deleteMany({
      where: { id: { in: [...userIds, adminId, otherAdminId] } },
    });

    await prisma.organizer.deleteMany({ where: { id: organizerId } });
  });

  it("provisions without a password, enforces normalized uniqueness and authorizes server-side", async () => {
    await expect(
      service.create(
        { id: "other", role: "ORGANIZER" },
        { name: "Pessoa", email, organizerId },
      ),
    ).rejects.toThrow("permissão");
    const id = await service.create(admin, {
      name: "Pessoa",
      email,
      organizerId,
    });
    userIds.push(id);
    const user = await prisma.user.findUniqueOrThrow({ where: { id } });
    expect(user).toMatchObject({
      isActive: true,
      passwordHash: null,
      organizerId,
    });
    await prisma.user.update({
      where: { id },
      data: { email: `  ${email.toUpperCase()}  ` },
    });
    await expect(
      service.create(admin, { name: "Duplicada", email, organizerId }),
    ).rejects.toThrow("e-mail");
    await prisma.user.update({ where: { id }, data: { email } });
    const listed = await service.list(admin, {
      search: suffix,
      page: 1,
      pageSize: 10,
      sortBy: "name",
      sortDirection: "asc",
    });
    expect(listed.items.map((item) => item.id)).toContain(id);
  });

  it("prevents concurrent normalized e-mail duplicates across administrators", async () => {
    const data = {
      name: "Pessoa",
      email: `${suffix}-race@example.test`,
      organizerId,
    };
    const results = await Promise.allSettled([
      service.create(admin, data),
      service.create({ id: otherAdminId, role: "ADMIN" }, data),
    ]);
    const successes = results.filter((result) => result.status === "fulfilled");
    const failures = results.filter((result) => result.status === "rejected");
    for (const result of successes) userIds.push(result.value);
    expect(successes).toHaveLength(1);
    expect(failures).toHaveLength(1);
  });

  it("replaces links and consumes a link once under concurrency even with inactive organization", async () => {
    const id = userIds[0];
    const old = token(await service.issue(admin, id));
    const current = token(await service.issue(admin, id));
    expect(current).not.toBe(old);
    const stored = await prisma.accountAccessLink.findUniqueOrThrow({
      where: { tokenHash: hash(current) },
    });
    expect(stored.tokenHash).not.toContain(current);
    await expect(service.consume(old, password)).rejects.toThrow("inválido");
    const results = await Promise.allSettled([
      service.consume(current, password),
      service.consume(current, password),
    ]);
    expect(
      results.filter((result) => result.status === "fulfilled"),
    ).toHaveLength(1);
    expect(
      results.filter((result) => result.status === "rejected"),
    ).toHaveLength(1);
    const user = await prisma.user.findUniqueOrThrow({ where: { id } });
    expect(user.sessionVersion).toBe(1);
    expect(
      user.passwordHash && (await argon2.verify(user.passwordHash, password)),
    ).toBe(true);
  }, 30_000);

  it("expires links, rolls back on audit failure, and revokes on disable or e-mail change", async () => {
    const id = userIds[0];
    const expired = token(await service.issue(admin, id));
    await prisma.accountAccessLink.update({
      where: { tokenHash: hash(expired) },
      data: { expiresAt: new Date(0) },
    });
    await expect(service.consume(expired, password)).rejects.toThrow(
      "inválido",
    );
    const valid = token(await service.issue(admin, id));
    const failed = vi
      .spyOn(audit, "writeAuditLog")
      .mockRejectedValueOnce(new Error("synthetic audit failure"));
    try {
      await expect(service.consume(valid, password)).rejects.toThrow(
        "synthetic audit failure",
      );
    } finally {
      failed.mockRestore();
    }
    expect(
      (
        await prisma.accountAccessLink.findUniqueOrThrow({
          where: { tokenHash: hash(valid) },
        })
      ).usedAt,
    ).toBeNull();
    await service.setActive(admin, id, false);
    await service.setActive(admin, id, true);
    await expect(service.consume(valid, password)).rejects.toThrow("inválido");
    const beforeEmail = token(await service.issue(admin, id));
    await service.update(admin, {
      id,
      name: "Pessoa",
      email: `${suffix}-new@example.test`,
    });
    const user = await prisma.user.findUniqueOrThrow({ where: { id } });
    expect(user.passwordHash).toBeNull();
    expect(user.sessionVersion).toBe(3);
    await expect(service.consume(beforeEmail, password)).rejects.toThrow(
      "inválido",
    );
    const logs = await prisma.auditLog.findMany({
      where: { entity: "OrganizerAccount", entityId: id },
    });
    expect(JSON.stringify(logs)).not.toContain(valid);
    expect(JSON.stringify(logs)).not.toContain(password);
  }, 30_000);

  it("serializes email changes and deactivation against link operations", async () => {
    const emailId = await service.create(admin, {
      name: "Pessoa",
      email: `${suffix}-email-race@example.test`,
      organizerId,
    });
    userIds.push(emailId);
    const oldToken = token(await service.issue(admin, emailId));
    const [consumption, update] = await Promise.allSettled([
      service.consume(oldToken, password),
      service.update(admin, {
        id: emailId,
        name: "Pessoa",
        email: `${suffix}-changed@example.test`,
      }),
    ]);
    expect(update.status).toBe("fulfilled");
    if (consumption.status === "rejected") {
      expect(consumption.reason.message).toMatch(/inválido/);
    }
    expect(
      (await prisma.user.findUniqueOrThrow({ where: { id: emailId } }))
        .passwordHash,
    ).toBeNull();
    await expect(service.consume(oldToken, password)).rejects.toThrow(
      "inválido",
    );

    const disabledId = await service.create(admin, {
      name: "Pessoa",
      email: `${suffix}-disable-race@example.test`,
      organizerId,
    });
    userIds.push(disabledId);
    const [issued, deactivated] = await Promise.allSettled([
      service.issue({ id: otherAdminId, role: "ADMIN" }, disabledId),
      service.setActive(admin, disabledId, false),
    ]);
    expect(deactivated.status).toBe("fulfilled");
    await service.setActive(admin, disabledId, true);
    if (issued.status === "fulfilled") {
      await expect(
        service.consume(token(issued.value), password),
      ).rejects.toThrow("inválido");
    } else {
      expect(issued.reason.message).toMatch(/Ative a conta/);
    }
  }, 30_000);
});
