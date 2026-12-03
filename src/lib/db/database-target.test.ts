import { describe, expect, it } from "vitest";

import {
  assertEnvironmentDatabase,
  resolveDatabaseUrl,
} from "./database-target";

describe("resolveDatabaseUrl", () => {
  it("resolves the configurable local PostgreSQL port", () => {
    expect(
      resolveDatabaseUrl(
        "postgresql://starter:local@127.0.0.1:${STARTER_POSTGRES_PORT}/trekking_hub_dev",
        { STARTER_POSTGRES_PORT: "54330" },
      ),
    ).toBe("postgresql://starter:local@127.0.0.1:54330/trekking_hub_dev");
  });

  it.each(["0", "65536", "abc", ""])(
    "rejects an invalid local database port: %s",
    (port) => {
      expect(() =>
        resolveDatabaseUrl(
          "postgresql://starter:local@127.0.0.1:${STARTER_POSTGRES_PORT}/trekking_hub_dev",
          { STARTER_POSTGRES_PORT: port },
        ),
      ).toThrow("STARTER_POSTGRES_PORT must be a valid TCP port.");
    },
  );

  it("rejects placeholders other than the approved port setting", () => {
    expect(() =>
      resolveDatabaseUrl(
        "postgresql://starter:local@127.0.0.1:${DATABASE_HOST}/trekking_hub_dev",
        { DATABASE_HOST: "localhost" },
      ),
    ).toThrow("Unsupported DATABASE_URL placeholder: DATABASE_HOST.");
  });
});

describe("assertEnvironmentDatabase", () => {
  it("accepts only the isolated local development and test databases", () => {
    expect(
      assertEnvironmentDatabase(
        "postgresql://starter:local@127.0.0.1:54329/trekking_hub_dev",
        "development",
      ).database,
    ).toBe("trekking_hub_dev");

    expect(
      assertEnvironmentDatabase(
        "postgresql://starter:local@127.0.0.1:54329/trekking_hub_test",
        "test",
      ).database,
    ).toBe("trekking_hub_test");
  });

  it.each([
    ["sistema_agendamento_dev", "development"],
    ["sistema_agendamento_test", "test"],
    ["trekking_hub_test", "development"],
    ["trekking_hub_dev", "test"],
    ["software_starter_dev", "development"],
    ["software_starter_test", "test"],
  ] as const)(
    "rejects database %s for the %s environment",
    (database, environment) => {
      expect(() =>
        assertEnvironmentDatabase(
          `postgresql://starter:local@127.0.0.1:54329/${database}`,
          environment,
        ),
      ).toThrow();
    },
  );
});
