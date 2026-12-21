/**
 * Schema: productCreateForm — validação RHF para criação completa de produto no admin.
 *
 * Valida preço BRL estrito com isValidBrlPrice, slug canônico e peso obrigatório >= 1g.
 *
 * Usado em: ProductCreateForm, productCreateFormData.types.
 */
import { z } from "zod";
import { isValidBrlPrice } from "@features/admin/utils/parsePrice";
import { slugSchema } from "@shared/schemas/primitives.schema";

export const productCreateFormSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Mínimo 2 caracteres")
    .max(120, "Máximo 120 caracteres"),
  slug: slugSchema,
  price: z.string().refine((v) => isValidBrlPrice(v), "Preço inválido — ex: 199,90"),
  compare_at_price: z
    .string()
    .optional()
    .refine((v) => !v || v.trim() === "" || isValidBrlPrice(v, true), "Valor inválido"),
  weight: z.string().refine((v) => {
    const trimmed = v.trim();
    if (!/^\d+$/.test(trimmed)) return false;
    return parseInt(trimmed, 10) >= 1;
  }, "Mínimo 1 grama"),
  category_id: z.string().optional(),
  max_installments: z.string().optional(),
  description: z.string().max(5000, "Máximo 5000 caracteres").optional(),
  short_description: z.string().max(500, "Máximo 500 caracteres").optional(),
  featured: z.boolean(),
  is_new: z.boolean(),
  is_sale: z.boolean(),
  is_outlet: z.boolean(),
  frame_shape: z.string().optional(),
  frame_material: z.string().optional(),
  lens_type: z.string().optional(),
  seo_title: z.string().max(200, "Máximo 200 caracteres").optional(),
  seo_description: z.string().max(500, "Máximo 500 caracteres").optional(),
});
