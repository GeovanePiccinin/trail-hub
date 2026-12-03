import argon2 from "argon2";
import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";

import { prisma } from "@/lib/db/prisma";
import { isSessionValid } from "@/lib/auth/session-policy";
import { writeAuditLog } from "@/lib/audit/audit-log";
import {
  enforceLoginRateLimit,
  RateLimitExceededError,
} from "@/lib/rate-limit/rate-limit";

export const { auth, handlers, signIn, signOut } = NextAuth({
  pages: {
    signIn: "/login",
  },
  providers: [
    Credentials({
      credentials: {
        email: {},
        password: {},
      },

      async authorize(credentials, request) {
        const email = credentials?.email;
        const password = credentials?.password;

        if (typeof email !== "string" || typeof password !== "string") {
          return null;
        }

        const forwardedAddress =
          request.headers.get("x-vercel-forwarded-for") ??
          request.headers.get("x-forwarded-for")?.split(",").at(-1)?.trim() ??
          request.headers.get("x-real-ip") ??
          undefined;

        try {
          await enforceLoginRateLimit(email, forwardedAddress);
        } catch (error: unknown) {
          if (error instanceof RateLimitExceededError) {
            return null;
          }
          throw error;
        }

        const normalizedEmail = email.trim().toLowerCase();
        const matches = await prisma.$queryRaw<{ id: string }[]>`
          SELECT "id" FROM "users" WHERE lower(btrim("email")) = ${normalizedEmail}
        `;
        if (matches.length !== 1) return null;

        const user = await prisma.user.findUnique({
          where: { id: matches[0].id },
          include: {
            organizer: {
              select: { isActive: true, sessionVersion: true },
            },
          },
        });

        if (
          !user ||
          !user.isActive ||
          user.email.trim().toLowerCase() !== normalizedEmail ||
          !user.passwordHash ||
          (user.role === "ORGANIZER" && !user.organizer?.isActive)
        ) {
          return null;
        }

        const passwordIsValid = await argon2.verify(
          user.passwordHash,
          password,
        );

        if (!passwordIsValid) {
          return null;
        }

        await writeAuditLog({
          actorId: user.id,
          action: "login",
          entity: "User",
          entityId: user.id,
        });

        return {
          id: user.id,
          name: user.name,
          email: user.email,
          ...(user.role === "ORGANIZER" && user.organizerId && user.organizer
            ? {
                organizerId: user.organizerId,
                organizerSessionVersion: user.organizer.sessionVersion,
                userSessionVersion: user.sessionVersion,
              }
            : {}),
        };
      },
    }),
  ],

  session: {
    strategy: "jwt",
  },

  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.organizerId = user.organizerId;
        token.organizerSessionVersion = user.organizerSessionVersion;
        token.userSessionVersion = user.userSessionVersion;
      }
      if (!token.sub) return null;

      const currentUser = await prisma.user.findUnique({
        where: { id: token.sub },
        select: {
          role: true,
          isActive: true,
          sessionVersion: true,
          organizerId: true,
          organizer: { select: { isActive: true, sessionVersion: true } },
        },
      });

      return isSessionValid(currentUser, {
        organizerId: token.organizerId,
        organizerSessionVersion: token.organizerSessionVersion,
        userSessionVersion: token.userSessionVersion,
      })
        ? token
        : null;
    },
    async session({ session, token }) {
      if (!token.sub) {
        return session;
      }

      session.user.id = token.sub;
      session.user.organizerId =
        typeof token.organizerId === "string" ? token.organizerId : undefined;
      session.user.organizerSessionVersion =
        typeof token.organizerSessionVersion === "number"
          ? token.organizerSessionVersion
          : undefined;
      session.user.userSessionVersion =
        typeof token.userSessionVersion === "number"
          ? token.userSessionVersion
          : undefined;

      return session;
    },
  },
});
