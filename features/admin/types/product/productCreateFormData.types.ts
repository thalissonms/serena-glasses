/**
 * Types: productCreateFormData — tipo inferido do schema de criação de produto.
 *
 * Derivado via z.infer de productCreateForm.schema sem duplicação manual.
 *
 * Usado em: ProductCreateForm, productCreate.mapper, useProductCreate.
 */
import { z } from "zod";
import { productCreateFormSchema } from "@features/admin/schemas/product/form/productCreateForm.schema";

export type ProductCreateFormData = z.infer<typeof productCreateFormSchema>;
