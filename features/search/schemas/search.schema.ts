/**
 * Schema: search — validadores Zod v4 para parâmetros de busca e filtros públicos.
 *
 * Normaliza consulta textual e facetas de catálogo recebidas em query string.
 *
 * Usado em: src/app/api/search/route.ts, src/app/(app)/search/page.tsx.
 */
import { z } from "zod";
import {
  frameMaterialEnum,
  frameShapeEnum,
  lensTypeEnum,
  productSortByEnum,
} from "@features/products/schemas/product.schema";

export const searchApiQuerySchema = z
  .object({
    q: z.string().trim().max(100, "query_too_long").default(""),
    subcategory: z.string().trim().max(60).optional(),
    shape: z.string().trim().max(40).optional(),
    color: z.string().trim().max(60).optional(),
  })
  .refine(
    (d) => Boolean(d.subcategory || d.shape || d.color) || d.q.length >= 2,
    { message: "query_too_short", path: ["q"] },
  );

export const catalogSearchParamsSchema = z.object({
  q: z.string().trim().max(100).optional(),
  category: z.string().trim().max(60).optional(),
  subcategory: z.string().trim().max(60).optional(),
  shape: frameShapeEnum.optional(),
  material: frameMaterialEnum.optional(),
  lens: lensTypeEnum.optional(),
  color: z.string().trim().max(60).optional(),
  sort: productSortByEnum.optional(),
  inStock: z.enum(["true", "false"]).optional(),
  onSale: z.enum(["true", "false"]).optional(),
  outlet: z.enum(["true", "false"]).optional(),
});
