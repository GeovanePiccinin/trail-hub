import type { Role } from "@/generated/prisma/enums";

type SessionUser = {
  role: Role;
  isActive: boolean;
  sessionVersion: number;
  organizerId: string | null;
  organizer: { isActive: boolean; sessionVersion: number } | null;
};

type SessionClaims = {
  organizerId?: unknown;
  organizerSessionVersion?: unknown;
  userSessionVersion?: unknown;
};

export function isSessionValid(
  user: SessionUser | null,
  claims: SessionClaims,
): boolean {
  if (!user?.isActive) return false;
  if (user.role === "ADMIN") {
    return claims.organizerId === undefined && user.organizerId === null;
  }
  return (
    user.organizerId !== null &&
    user.organizer?.isActive === true &&
    claims.organizerId === user.organizerId &&
    claims.organizerSessionVersion === user.organizer.sessionVersion &&
    claims.userSessionVersion === user.sessionVersion
  );
}
