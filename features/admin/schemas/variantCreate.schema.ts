/**
 * Schema: variantCreate — validador Zod v4 para criação de variante de cor do produto.
 *
 * Utiliza hexColorSchema canônico para validação #RRGGBB.
 *
 * Usado em: api/admin/products/[id]/variants/route.ts.
 */
import { z } from "zod";
import { hexColorSchema } from "@shared/schemas/primitives.schema";

export const variantCreateSchema = z.object({
  color_name: z.string().trim().min(1).max(60),
  color_hex: hexColorSchema,
  in_stock: z.boolean().default(true),
});

export type VariantCreateInput = z.infer<typeof variantCreateSchema>;
