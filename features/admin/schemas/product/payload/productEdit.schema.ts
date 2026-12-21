/**
 * Schema: productEdit — validadores Zod v4 para atualização parcial (PATCH) de produto no admin.
 *
 * Exige weight >= 1 (NOT NULL no Postgres), price > 0 e URL HTTP válida para vídeo.
 *
 * Usado em: api/admin/products/[id]/route.ts, productDetails.mapper, productDetails.service.
 */
import { z } from "zod";
import {
  FRAME_MATERIALS,
  FRAME_SHAPES,
  LENS_TYPES,
} from "@features/products/schemas/product.schema";
import { dbIdSchema, httpUrlSchema, slugSchema } from "@shared/schemas/primitives.schema";

export { FRAME_MATERIALS, FRAME_SHAPES, LENS_TYPES };

export const productPatchSchema = z
  .object({
    name: z.string().trim().min(2).max(120).optional(),
    slug: slugSchema.optional(),
    description: z.string().max(5000).nullable().optional(),
    short_description: z.string().max(500).nullable().optional(),

    price: z.number().int().positive("Preço deve ser maior que zero").optional(),
    compare_at_price: z.number().int().positive("Valor comparativo deve ser maior que zero").nullable().optional(),

    category_id: dbIdSchema.nullable().optional(),
    subcategory_ids: z.array(dbIdSchema).optional(),
    frame_shape: z.enum(FRAME_SHAPES).nullable().optional(),
    frame_material: z.enum(FRAME_MATERIALS).nullable().optional(),
    lens_type: z.enum(LENS_TYPES).nullable().optional(),

    active: z.boolean().optional(),
    featured: z.boolean().optional(),
    is_new: z.boolean().optional(),
    is_sale: z.boolean().optional(),
    is_outlet: z.boolean().optional(),

    uv_protection: z.boolean().optional(),
    weight: z.number().int().min(1, "Peso mínimo é 1 grama").optional(),
    dimensions: z.string().trim().max(100).nullable().optional(),

    tags: z.array(z.string().trim().max(50)).max(30).optional(),
    included_accessories: z.array(z.string().trim().max(100)).max(20).optional(),

    seo_title: z.string().trim().max(200).nullable().optional(),
    seo_description: z.string().trim().max(500).nullable().optional(),
    seo_keywords: z.array(z.string().trim().max(50)).max(30).optional(),

    max_installments: z.number().int().min(1).max(12).optional(),

    video_url: httpUrlSchema.nullable().optional(),
  })
  .refine(
    (d) =>
      d.price === undefined ||
      d.compare_at_price == null ||
      d.compare_at_price > d.price,
    {
      message: "Preço comparativo deve ser maior que o preço atual",
      path: ["compare_at_price"],
    },
  );

export type ProductPatchInput = z.infer<typeof productPatchSchema>;
