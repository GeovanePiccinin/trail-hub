"use server";

import { requireAuthenticatedActor } from "@/lib/auth/get-authenticated-user";
import { runServerAction } from "@/lib/observability/server-action";
import * as service from "./organizer-account.service";
import { accountListQuerySchema } from "./organizer-account.query";
import {
  accountIdSchema,
  consumeLinkSchema,
  createAccountSchema,
  updateAccountSchema,
} from "./organizer-account.schema";

export async function getAccounts(input: unknown) {
  return runServerAction("organizer-account.list", async () =>
    service.list(
      await requireAuthenticatedActor(),
      accountListQuerySchema.parse(input),
    ),
  );
}
export async function getAccount(input: unknown) {
  return runServerAction("organizer-account.detail", async () =>
    service.detail(
      await requireAuthenticatedActor(),
      accountIdSchema.parse(input).id,
    ),
  );
}
export async function createAccountAction(input: unknown) {
  return runServerAction("organizer-account.create", async () =>
    service.create(
      await requireAuthenticatedActor(),
      createAccountSchema.parse(input),
    ),
  );
}
export async function updateAccountAction(input: unknown) {
  return runServerAction("organizer-account.update", async () =>
    service.update(
      await requireAuthenticatedActor(),
      updateAccountSchema.parse(input),
    ),
  );
}
export async function setAccountActiveAction(input: unknown, active: boolean) {
  return runServerAction(
    active ? "organizer-account.activate" : "organizer-account.deactivate",
    async () => {
      if (typeof active !== "boolean")
        throw new Error("Invalid account status.");
      return service.setActive(
        await requireAuthenticatedActor(),
        accountIdSchema.parse(input).id,
        active,
      );
    },
  );
}
export async function issueAccountLinkAction(input: unknown) {
  return runServerAction("organizer-account.issue", async () =>
    service.issue(
      await requireAuthenticatedActor(),
      accountIdSchema.parse(input).id,
    ),
  );
}
export async function consumeAccountLinkAction(input: unknown) {
  return runServerAction("organizer-account.consume", async () => {
    const data = consumeLinkSchema.parse(input);
    await service.consume(data.token, data.password);
  });
}
