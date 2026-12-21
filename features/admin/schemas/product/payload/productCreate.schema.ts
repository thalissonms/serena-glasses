/**
 * Schema: productCreate — validador Zod v4 de criação de produto (POST) no admin.
 *
 * Exige slug canônico, preço em centavos positivo, peso inteiro >= 1g e IDs GUID válidos.
 *
 * Usado em: api/admin/products/route.ts, productCreate.mapper, productCreate.service.
 */
import { z } from "zod";
import { dbIdSchema, slugSchema } from "@shared/schemas/primitives.schema";

export const productCreateSchema = z.object({
  name: z.string().trim().min(2).max(120),
  slug: slugSchema,
  price: z.number().int().positive("Preço deve ser maior que zero"),
  weight: z.number().int().min(1, "Peso deve ser maior que 0"),
  category_id: dbIdSchema.optional(),
  subcategory_ids: z.array(dbIdSchema).optional(),
});

export type ProductCreateInput = z.infer<typeof productCreateSchema>;
