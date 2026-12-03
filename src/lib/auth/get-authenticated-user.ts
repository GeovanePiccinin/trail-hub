import { redirect } from "next/navigation";

import { auth } from "@/auth";
import { AuthenticationError } from "@/lib/auth/authorization";
import { isSessionValid } from "@/lib/auth/session-policy";
import { prisma } from "@/lib/db/prisma";
import { getObservabilityContext } from "@/lib/observability/context";
import { enforceAuthenticatedActionRateLimit } from "@/lib/rate-limit/rate-limit";
import type { Role } from "@/generated/prisma/enums";

export type AuthenticatedActor = {
  id: string;
  name: string;
  email: string;
  role: Role;
};

export {
  AuthenticationError,
  AuthorizationError,
  requireRole,
} from "@/lib/auth/authorization";

export async function findAuthenticatedActor(): Promise<AuthenticatedActor | null> {
  const session = await auth();

  if (!session?.user?.id) {
    return null;
  }

  const user = await prisma.user.findUnique({
    where: {
      id: session.user.id,
    },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      isActive: true,
      sessionVersion: true,
      organizerId: true,
      organizer: { select: { isActive: true, sessionVersion: true } },
    },
  });

  if (!user || !isSessionValid(user, session.user)) {
    return null;
  }

  const actor = {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
  };

  const operation = getObservabilityContext()?.operation;
  if (operation) {
    await enforceAuthenticatedActionRateLimit(actor.id, operation);
  }

  return actor;
}

export async function requireAuthenticatedActor(): Promise<AuthenticatedActor> {
  const actor = await findAuthenticatedActor();

  if (!actor) {
    throw new AuthenticationError();
  }

  return actor;
}

export async function getAuthenticatedUser(): Promise<AuthenticatedActor> {
  const actor = await findAuthenticatedActor();

  if (!actor) {
    redirect("/login");
  }

  return actor;
}
