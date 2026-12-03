import type { Role } from "@/generated/prisma/enums";

export class AuthenticationError extends Error {
  constructor() {
    super("Usuário não autenticado.");
    this.name = "AuthenticationError";
  }
}

export class AuthorizationError extends Error {
  constructor() {
    super("Você não tem permissão para executar esta operação.");
    this.name = "AuthorizationError";
  }
}

export function requireRole(actor: { role: Role }, role: Role): void {
  if (actor.role !== role) throw new AuthorizationError();
}
