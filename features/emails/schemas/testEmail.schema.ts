/**
 * Schema: testEmail — validador Zod v4 para disparo de e-mail de teste administrativo.
 *
 * Utiliza emailSchema canônico com trim e limite de 254 caracteres.
 *
 * Usado em: src/app/api/admin/test-email/route.ts.
 */
import { z } from "zod";
import { emailSchema } from "@shared/schemas/primitives.schema";

export const testEmailSchema = z.object({
  to: emailSchema,
});

export type TestEmailInput = z.infer<typeof testEmailSchema>;
