import { createHash, randomBytes } from "node:crypto";
import argon2 from "argon2";
import type { Role } from "@/generated/prisma/enums";
import { requireRole } from "@/lib/auth/authorization";
import { enforceAccessLinkRateLimit } from "@/lib/rate-limit/rate-limit";
import type { AccountListQuery } from "./organizer-account.query";
import type {
  CreateAccountData,
  UpdateAccountData,
} from "./organizer-account.schema";
import * as repository from "./organizer-account.repository";

type Actor = { id: string; role: Role };

function hashToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

function accessLinkUrl(token: string): string {
  const configured = process.env.NEXTAUTH_URL;
  if (!configured)
    throw new Error("NEXTAUTH_URL is required for account links.");
  const base = new URL(configured);
  const isLocal = ["localhost", "127.0.0.1", "[::1]"].includes(base.hostname);
  if (
    base.username ||
    base.password ||
    (base.protocol !== "https:" &&
      !(
        base.protocol === "http:" &&
        isLocal &&
        process.env.APP_ENV !== "production"
      ))
  ) {
    throw new Error(
      "NEXTAUTH_URL must be a trusted HTTPS origin (or local HTTP in development).",
    );
  }
  const url = new URL("/set-password", base.origin);
  url.hash = `token=${token}`;
  return url.toString();
}

export async function list(actor: Actor, query: AccountListQuery) {
  requireRole(actor, "ADMIN");
  return repository.listAccounts(query);
}
export async function detail(actor: Actor, id: string) {
  requireRole(actor, "ADMIN");
  return repository.getAccount(id);
}
export async function create(actor: Actor, data: CreateAccountData) {
  requireRole(actor, "ADMIN");
  return repository.createAccount(actor.id, data);
}
export async function update(actor: Actor, data: UpdateAccountData) {
  requireRole(actor, "ADMIN");
  return repository.updateAccount(actor.id, data);
}
export async function setActive(actor: Actor, id: string, active: boolean) {
  requireRole(actor, "ADMIN");
  return repository.setAccountActive(actor.id, id, active);
}
export async function issue(actor: Actor, id: string) {
  requireRole(actor, "ADMIN");
  const token = randomBytes(32).toString("base64url");
  const link = accessLinkUrl(token);
  await repository.issueLink(actor.id, id, hashToken(token));
  return link;
}
export async function consume(token: string, password: string) {
  const tokenHash = hashToken(token);
  await enforceAccessLinkRateLimit(tokenHash);
  const passwordHash = await argon2.hash(password);
  await repository.consumeLink(tokenHash, passwordHash);
}
