/**
 * Types: productVariantAdd — tipo inferido do schema de criação de variante.
 *
 * Derivado via z.infer de productVariantAddForm.schema.
 *
 * Usado em: ProductVariantsTab, useProductVariant, productVariant.service.
 */
import z from "zod";
import { variantAddSchema } from "@features/admin/schemas/product/form/productVariantAddForm.schema";

export type VariantAddData = z.infer<typeof variantAddSchema>;
