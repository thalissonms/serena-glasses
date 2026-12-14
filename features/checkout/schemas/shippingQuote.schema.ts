/**
 * Schema: shippingQuote — validador Zod v4 para cotação de frete (`POST /api/checkout/shipping/quote`).
 *
 * Reutiliza primitivos cepSchema e dbIdSchema com limites por item.
 *
 * Usado em: src/app/api/checkout/shipping/quote/route.ts.
 */
import { z } from "zod";
import { cepSchema, dbIdSchema } from "@shared/schemas/primitives.schema";

export const shippingQuoteSchema = z.object({
  cep: cepSchema,
  items: z
    .array(
      z.object({
        variantId: dbIdSchema,
        quantity: z.number().int().min(1).max(20),
      }),
    )
    .min(1)
    .max(50),
});

export type ShippingQuoteInput = z.infer<typeof shippingQuoteSchema>;
