/**
 * Schema: productImage — validador Zod v4 para atualização parcial de imagem do produto.
 *
 * Normaliza alt text com trim e valida posição inteira não negativa.
 *
 * Usado em: api/admin/products/[id]/images/[imageId]/route.ts.
 */
import { z } from "zod";

export const imagePatchSchema = z.object({
  position: z.number().int().nonnegative().optional(),
  alt: z.string().trim().max(200).nullable().optional(),
});

export type ImagePatchInput = z.infer<typeof imagePatchSchema>;
