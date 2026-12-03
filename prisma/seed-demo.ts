import argon2 from "argon2";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";

import { assertEnvironmentDatabase } from "../src/lib/db/database-target";
import { verifyLiveDatabase } from "../scripts/lib/verify-live-database";

const adminId = "starter-demo-admin";
const exampleItemId = "starter-demo-example-item";

export async function runDemoSeed(): Promise<void> {
  const environment = process.env.APP_ENV;
  if (environment !== "development" && environment !== "test") {
    throw new Error("Demo seed is enabled only for development and test.");
  }

  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) {
    throw new Error("DATABASE_URL is not configured.");
  }
  assertEnvironmentDatabase(connectionString, environment);
  const { target } = await verifyLiveDatabase();

  const adminEmail = process.env.DEMO_ADMIN_EMAIL?.trim().toLowerCase();
  const adminPassword = process.env.DEMO_ADMIN_PASSWORD?.trim();
  if (!adminEmail || !adminPassword || adminPassword.length < 8) {
    throw new Error(
      "Set DEMO_ADMIN_EMAIL and a DEMO_ADMIN_PASSWORD of at least 8 characters.",
    );
  }

  const passwordHash = await argon2.hash(adminPassword);
  const prisma = new PrismaClient({
    adapter: new PrismaPg(
      { connectionString },
      { schema: process.env.DATABASE_SCHEMA ?? target.schema },
    ),
  });

  try {
    await prisma.$transaction(async (transaction) => {
      const existingUser = await transaction.user.findUnique({
        where: { id: adminId },
        select: { email: true },
      });

      const conflictingEmail = await transaction.user.findUnique({
        where: { email: adminEmail },
        select: { id: true },
      });
      if (conflictingEmail && conflictingEmail.id !== adminId) {
        throw new Error(
          "The configured demo admin email is already owned by another user.",
        );
      }

      if (existingUser) {
        await transaction.user.update({
          where: { id: adminId },
          data: {
            name: "Starter Administrator",
            email: adminEmail,
            passwordHash,
            role: "ADMIN",
          },
        });
      } else {
        await transaction.user.create({
          data: {
            id: adminId,
            name: "Starter Administrator",
            email: adminEmail,
            passwordHash,
            role: "ADMIN",
          },
        });
      }

      const existingItem = await transaction.exampleItem.findUnique({
        where: { id: exampleItemId },
        select: { id: true },
      });

      if (existingItem) {
        await transaction.exampleItem.update({
          where: { id: exampleItemId },
          data: {
            name: "Example item",
            description: "A minimal starter example record.",
            active: true,
          },
        });
      } else {
        await transaction.exampleItem.create({
          data: {
            id: exampleItemId,
            name: "Example item",
            description: "A minimal starter example record.",
          },
        });
      }
    });

    console.log(
      `Starter seed is ready in ${target.database} for ${adminEmail}.`,
    );
  } finally {
    await prisma.$disconnect();
  }
}
