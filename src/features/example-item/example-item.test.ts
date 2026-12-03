/**
 * @vitest-environment node
 */

import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { prisma } from "@/lib/db/prisma";

import {
  createExampleItem,
  deleteExampleItem,
  findExampleItems,
  updateExampleItem,
} from "./example-item.repository";

import { createExampleItemSchema } from "./example-item.schema";

describe("ExampleItem", () => {
  let createdItemIds: string[];

  beforeEach(() => {
    createdItemIds = [];
  });

  describe("schema", () => {
    it("accepts valid data", () => {
      const result = createExampleItemSchema.safeParse({
        name: "Primeiro item",
        description: "Item de exemplo",
        active: true,
      });

      expect(result.success).toBe(true);
    });

    it("rejects invalid data", () => {
      const result = createExampleItemSchema.safeParse({
        name: "",
        description: "",
        active: true,
      });

      expect(result.success).toBe(false);
    });
  });

  describe("repository", () => {
    afterEach(async () => {
      if (createdItemIds.length === 0) {
        return;
      }

      await prisma.exampleItem.deleteMany({
        where: { id: { in: createdItemIds } },
      });
    });

    it("creates and lists an item without tenant scope", async () => {
      const searchTerm = crypto.randomUUID();
      const name = `Primeiro item ${searchTerm}`;
      const id = await createExampleItem({
        name,
        description: "Item de demonstração",
        active: true,
      });
      createdItemIds.push(id);

      const result = await findExampleItems({
        search: searchTerm,
        page: 1,
        pageSize: 20,
        sortBy: "name",
        sortDirection: "asc",
      });

      expect(result.total).toBe(1);
      expect(result.items).toHaveLength(1);
      expect(result.items[0]).toMatchObject({
        name,
        description: "Item de demonstração",
        active: true,
      });
    });

    it("updates and deletes an item by its identifier", async () => {
      const searchTerm = crypto.randomUUID();
      const id = await createExampleItem({
        name: `Item ${searchTerm}`,
        description: "Antes da atualização",
        active: true,
      });
      createdItemIds.push(id);

      await updateExampleItem({
        id,
        name: `Item atualizado ${searchTerm}`,
        description: "Depois da atualização",
        active: true,
      });

      const updatedResult = await findExampleItems({
        search: searchTerm,
        page: 1,
        pageSize: 20,
        sortBy: "name",
        sortDirection: "asc",
      });

      expect(updatedResult.items[0]).toMatchObject({
        id,
        name: `Item atualizado ${searchTerm}`,
        description: "Depois da atualização",
      });

      await deleteExampleItem(id);
      const deletedResult = await findExampleItems({
        search: searchTerm,
        page: 1,
        pageSize: 20,
        sortBy: "name",
        sortDirection: "asc",
      });

      expect(deletedResult.total).toBe(0);
    });
  });
});
