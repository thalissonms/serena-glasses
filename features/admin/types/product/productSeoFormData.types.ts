/**
 * Types: productSeoFormData — tipo inferido do schema da aba de SEO do produto.
 *
 * Derivado via z.infer de productSeoForm.schema.
 *
 * Usado em: ProductSeoTab.
 */
import z from "zod";
import { productSeoSchema } from "@features/admin/schemas/product/form/productSeoForm.schema";

export type ProductSeoFormData = z.infer<typeof productSeoSchema>;
