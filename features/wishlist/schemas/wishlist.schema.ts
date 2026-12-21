/**
 * Schema: wishlist — validadores Zod v4 para identificador anônimo e mutações de favoritos.
 *
 * Centraliza schemas antes definidos inline em src/app/api/wishlist/route.ts.
 *
 * Usado em: src/app/api/wishlist/route.ts.
 */
import { z } from "zod";
import { dbIdSchema } from "@shared/schemas/primitives.schema";

export const wishlistAnonymousIdSchema = z.string().trim().min(4).max(120);

export const wishlistMutationSchema = z.object({
  anonymous_id: wishlistAnonymousIdSchema,
  product_id: dbIdSchema,
});

export type WishlistMutationInput = z.infer<typeof wishlistMutationSchema>;
