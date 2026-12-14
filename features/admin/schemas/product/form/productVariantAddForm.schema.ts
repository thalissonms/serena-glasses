/**
 * Schema: productVariantAddForm — validação RHF para inclusão de variante de cor no admin.
 *
 * Reutiliza hexColorSchema compartilhado sem regex inline duplicada.
 *
 * Usado em: ProductVariantFormModal / aba de variantes do admin.
 */
import { z } from "zod";
import { hexColorSchema } from "@shared/schemas/primitives.schema";

export const variantAddSchema = z.object({
  color_name: z.string().trim().min(1, "Obrigatório").max(60),
  color_hex: hexColorSchema,
  in_stock: z.boolean(),
});

export type VariantAddFormValues = z.infer<typeof variantAddSchema>;
