/**
 * Schema: review — validadores Zod v4 para submissão pública e moderação admin de avaliações.
 *
 * Centraliza regras antes embutidas nas rotas api/review/submit e api/admin/reviews/[id].
 *
 * Usado em: src/app/api/review/submit/route.ts, src/app/api/admin/reviews/[id]/route.ts.
 */
import { z } from "zod";
import { dbIdSchema } from "@shared/schemas/primitives.schema";

export const REVIEW_MAX_COMMENT_LENGTH = 400;

export const reviewSubmitSchema = z.object({
  reviewId: dbIdSchema,
  token: z.string().trim().min(10, "Token inválido").max(120, "Token inválido"),
  rating: z.number().int().min(1, "Nota mínima é 1").max(5, "Nota máxima é 5"),
  comment: z.string().nullable().optional(),
});

export type ReviewSubmitInput = z.infer<typeof reviewSubmitSchema>;

export const adminReviewPatchSchema = z.object({
  status: z.enum(["approved", "rejected"], {
    error: "Status deve ser 'approved' ou 'rejected'",
  }),
});

export type AdminReviewPatchInput = z.infer<typeof adminReviewPatchSchema>;
