import { z } from "zod";

const name = z
  .string()
  .trim()
  .min(2, "Informe ao menos 2 caracteres.")
  .max(100);
const email = z
  .string()
  .trim()
  .toLowerCase()
  .email("Informe um e-mail válido.")
  .max(254);
const id = z.string().min(1).max(100);

export const createAccountSchema = z
  .object({ name, email, organizerId: id })
  .strict();
export const updateAccountSchema = z.object({ id, name, email }).strict();
export const accountIdSchema = z.object({ id }).strict();
export const consumeLinkSchema = z
  .object({
    token: z.string().regex(/^[A-Za-z0-9_-]{43}$/),
    password: z
      .string()
      .min(12, "A senha deve ter pelo menos 12 caracteres.")
      .max(1024),
  })
  .strict();

export type CreateAccountData = z.output<typeof createAccountSchema>;
export type UpdateAccountData = z.output<typeof updateAccountSchema>;
