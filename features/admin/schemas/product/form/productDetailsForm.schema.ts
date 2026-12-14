/**
 * Schema: productDetailsForm — validação RHF dos detalhes do produto no admin.
 *
 * Valida preço BR estrito, slug canônico e peso obrigatório inteiro >= 1g.
 *
 * Usado em: useProductDetailsForm, productDetailsFormData.types.
 */
import { z } from "zod";
import { isValidBrlPrice } from "@features/admin/utils/parsePrice";
import { slugSchema } from "@shared/schemas/primitives.schema";

export const productDetailsFormSchema = z.object({
  name: z.string().trim().min(2, "Mínimo 2 caracteres").max(120),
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
  subcategory_ids: z.array(z.string()).optional(),
  max_installments: z.string().optional(),
  frame_shape: z.string().optional(),
  frame_material: z.string().optional(),
  lens_type: z.string().optional(),
  uv_protection: z.boolean(),
  featured: z.boolean(),
  is_new: z.boolean(),
  is_sale: z.boolean(),
  is_outlet: z.boolean(),
  dimensions: z.string().max(100).optional(),
  short_description: z.string().max(500).optional(),
  description: z.string().max(5000).optional(),
});
