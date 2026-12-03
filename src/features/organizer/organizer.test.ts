/**
 * @vitest-environment node
 */
import { randomUUID } from "node:crypto";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { prisma } from "@/lib/db/prisma";
import * as audit from "@/lib/audit/audit-log";
import * as service from "./organizer.service";
import { createOrganizerSchema } from "./organizer.schema";
import { isSessionValid } from "@/lib/auth/session-policy";

describe("organizer management", () => {
  const suffix = randomUUID();
  const adminIds = [randomUUID(), randomUUID()];
  const organizerIds: string[] = [];
  const userIds: string[] = [];
  const admin = { id: adminIds[0], role: "ADMIN" as const };
  const otherAdmin = { id: adminIds[1], role: "ADMIN" as const };
  const data = createOrganizerSchema.parse({ name: `Teste ${suffix}` });

  beforeAll(async () => {
    await prisma.user.createMany({
      data: adminIds.map((id) => ({
        id,
        name: "Synthetic admin",
        email: `${id}@example.test`,
        passwordHash: "synthetic",
        role: "ADMIN",
      })),
    });
  });
  afterAll(async () => {
    await prisma.auditLog.deleteMany({ where: { actorId: { in: adminIds } } });
    await prisma.user.deleteMany({
      where: { id: { in: [...adminIds, ...userIds] } },
    });
    await prisma.organizer.deleteMany({ where: { id: { in: organizerIds } } });
  });

  it("creates unique stable slugs under concurrent requests and audits creation", async () => {
    const createTracked = async (actor: typeof admin) => {
      const id = await service.create(actor, data);
      organizerIds.push(id);
      return id;
    };
    const ids = await Promise.all([
      createTracked(admin),
      createTracked(otherAdmin),
    ]);
    const rows = await prisma.organizer.findMany({
      where: { id: { in: ids } },
    });
    expect(new Set(rows.map((item) => item.slug)).size).toBe(2);
    expect(rows.every((item) => !item.isActive)).toBe(true);
    const listed = await service.list(admin, {
      search: suffix,
      status: "inactive",
      page: 1,
      pageSize: 10,
      sortBy: "name",
      sortDirection: "asc",
    });
    expect(listed.items.map((item) => item.id)).toEqual(
      expect.arrayContaining(ids),
    );
    const active = await service.list(admin, {
      search: suffix,
      status: "active",
      page: 1,
      pageSize: 10,
      sortBy: "name",
      sortDirection: "asc",
    });
    expect(active.items.some((item) => ids.includes(item.id))).toBe(false);
    const first = rows[0];
    await service.update(admin, {
      id: first.id,
      ...data,
      name: `Novo ${suffix}`,
    });
    expect(
      (await prisma.organizer.findUniqueOrThrow({ where: { id: first.id } }))
        .slug,
    ).toBe(first.slug);
    const logs = await prisma.auditLog.findMany({
      where: { entity: "Organizer", entityId: first.id },
    });
    expect(logs.map((log) => log.action)).toEqual(
      expect.arrayContaining(["create", "update"]),
    );
  }, 30_000);

  it("enforces contact rules and permanently revokes organizer sessions", async () => {
    const id = await service.create(admin, {
      ...data,
      name: `Fluxo ${suffix}`,
    });
    organizerIds.push(id);
    await expect(service.setActive(admin, id, true)).rejects.toThrow(
      "canal de contato",
    );
    await prisma.organizer.update({
      where: { id },
      data: { websiteUrl: "not-a-url" },
    });
    await expect(service.setActive(admin, id, true)).rejects.toThrow(
      "canal de contato",
    );
    const withContact = {
      ...data,
      name: `Fluxo ${suffix}`,
      websiteUrl: "https://example.test",
    };
    await service.update(admin, { id, ...withContact });
    await service.setActive(admin, id, true);
    await expect(service.update(admin, { id, ...data })).rejects.toThrow(
      "canal de contato",
    );
    for (let index = 0; index < 2; index++) {
      const userId = randomUUID();
      userIds.push(userId);
      await prisma.user.create({
        data: {
          id: userId,
          name: "Synthetic organizer",
          email: `${userId}@example.test`,
          passwordHash: "synthetic",
          role: "ORGANIZER",
          organizerId: id,
        },
      });
    }
    const token = {
      organizerId: id,
      organizerSessionVersion: 0,
      userSessionVersion: 0,
    };
    const auditFailure = vi
      .spyOn(audit, "writeAuditLog")
      .mockRejectedValueOnce(new Error("synthetic audit failure"));
    try {
      await expect(service.setActive(admin, id, false)).rejects.toThrow(
        "synthetic audit failure",
      );
      const unchanged = await prisma.organizer.findUniqueOrThrow({
        where: { id },
      });
      expect(unchanged).toMatchObject({ isActive: true, sessionVersion: 0 });
    } finally {
      auditFailure.mockRestore();
    }
    await service.setActive(admin, id, false);
    await expect(service.setActive(admin, id, false)).rejects.toThrow(
      "já está",
    );
    await service.setActive(admin, id, true);
    const user = await prisma.user.findUniqueOrThrow({
      where: { id: userIds[0] },
      select: {
        role: true,
        isActive: true,
        sessionVersion: true,
        organizerId: true,
        organizer: { select: { isActive: true, sessionVersion: true } },
      },
    });
    expect(user.organizer?.sessionVersion).toBe(1);
    expect(isSessionValid(user, token)).toBe(false);
    expect(isSessionValid(user, { ...token, organizerSessionVersion: 1 })).toBe(
      true,
    );
    expect(
      await prisma.user.count({
        where: { id: { in: userIds }, isActive: true },
      }),
    ).toBe(2);
    const events = await prisma.auditLog.findMany({
      where: { entity: "Organizer", entityId: id },
    });
    expect(events.map((event) => event.action)).toEqual(
      expect.arrayContaining(["activate", "deactivate"]),
    );
  }, 30_000);

  it("rejects unauthorized actors and rolls back if audit fails", async () => {
    await expect(
      service.create({ id: "other", role: "ORGANIZER" }, data),
    ).rejects.toThrow("permissão");
    const failedName = `Falha ${suffix}`;
    const spy = vi
      .spyOn(audit, "writeAuditLog")
      .mockRejectedValueOnce(new Error("synthetic audit failure"));
    try {
      await expect(
        service.create(admin, { ...data, name: failedName }),
      ).rejects.toThrow("synthetic audit failure");
      expect(
        await prisma.organizer.count({ where: { name: failedName } }),
      ).toBe(0);
    } finally {
      spy.mockRestore();
    }
  }, 30_000);

  it("preserves the contact invariant when activation races with an edit", async () => {
    const id = await service.create(admin, {
      ...data,
      name: `Corrida ${suffix}`,
      websiteUrl: "https://example.test",
    });
    organizerIds.push(id);
    await Promise.allSettled([
      service.setActive(admin, id, true),
      service.update(otherAdmin, {
        ...data,
        id,
        name: `Corrida ${suffix}`,
      }),
    ]);
    const current = await prisma.organizer.findUniqueOrThrow({ where: { id } });
    expect(current.isActive && !current.websiteUrl).toBe(false);
  }, 30_000);

  it("serializes concurrent edits of an active organizer", async () => {
    const id = await service.create(admin, {
      ...data,
      name: `Edições ${suffix}`,
      websiteUrl: "https://example.test",
    });
    organizerIds.push(id);
    await service.setActive(admin, id, true);
    await Promise.all([
      service.update(admin, {
        ...data,
        id,
        name: `Edição A ${suffix}`,
        websiteUrl: "https://a.example.test",
      }),
      service.update(otherAdmin, {
        ...data,
        id,
        name: `Edição B ${suffix}`,
        websiteUrl: "https://b.example.test",
      }),
    ]);
    const current = await prisma.organizer.findUniqueOrThrow({ where: { id } });
    expect(current.isActive).toBe(true);
    expect(["https://a.example.test", "https://b.example.test"]).toContain(
      current.websiteUrl,
    );
    expect(
      await prisma.auditLog.count({
        where: { entityId: id, action: "update" },
      }),
    ).toBe(2);
  }, 30_000);
});
