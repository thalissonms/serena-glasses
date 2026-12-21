/**
 * Schema: couponApply — validador Zod v4 para cálculo e validação de cupom no checkout.
 *
 * Reutiliza primitivos GUID e e-mail com limites seguros de carrinho.
 *
 * Usado em: src/app/api/checkout/coupon/validate/route.ts.
 */
import { z } from "zod";
import { dbIdSchema, emailSchema } from "@shared/schemas/primitives.schema";

export const couponApplySchema = z.object({
  code: z.string().trim().min(1).max(40),
  items: z
    .array(
      z.object({
        variantId: dbIdSchema,
        productId: dbIdSchema.optional(),
        quantity: z.number().int().min(1).max(20),
      }),
    )
    .min(1)
    .max(50),
  email: emailSchema.optional(),
});

export type CouponApplyInput = z.infer<typeof couponApplySchema>;
