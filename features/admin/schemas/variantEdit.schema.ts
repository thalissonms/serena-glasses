/**
 * Schema: variantEdit — validador Zod v4 para atualização parcial de variante no admin.
 *
 * Utiliza hexColorSchema canônico para cor e valida estoque inteiro não negativo.
 *
 * Usado em: api/admin/variants/[id]/route.ts.
 */
import { z } from "zod";
import { hexColorSchema } from "@shared/schemas/primitives.schema";

export const variantPatchSchema = z.object({
  stock_quantity: z.number().int().nonnegative().optional(),
  in_stock: z.boolean().optional(),
  color_name: z.string().trim().min(1).max(60).optional(),
  color_hex: hexColorSchema.optional(),
});

export type VariantPatchInput = z.infer<typeof variantPatchSchema>;
