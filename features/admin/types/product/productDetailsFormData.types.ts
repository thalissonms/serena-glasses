/**
 * Types: productDetailsFormData — tipo inferido do schema da aba de detalhes do produto.
 *
 * Derivado via z.infer de productDetailsForm.schema para RHF e mapper.
 *
 * Usado em: ProductDetailsTab, useProductDetailsForm, useProductUpdate, productDetails.mapper.
 */
import z from "zod";
import { productDetailsFormSchema } from "@features/admin/schemas/product/form/productDetailsForm.schema";

export type ProductDetailsFormData = z.infer<typeof productDetailsFormSchema>;
