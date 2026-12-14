/**
 * Schema: order — validadores Zod v4 para pedidos admin, consulta de rastreio e listagem.
 *
 * Reutiliza ORDER_STATUSES e garante payload compatível com TablesUpdate<"orders">.
 *
 * Usado em: api/admin/orders/[id]/route.ts, order/track/page.tsx, admin/orders/page.tsx.
 */
import { z } from "zod";
import { ORDER_STATUSES } from "@features/orders/consts/orders.const";
import { emailSchema } from "@shared/schemas/primitives.schema";

const optionalNullableTracking = z.preprocess(
  (v) => (typeof v === "string" && v.trim() === "" ? null : v),
  z.string().trim().max(120).nullable().optional(),
);

export const adminOrderPatchSchema = z
  .object({
    status: z.enum(ORDER_STATUSES).optional(),
    tracking_code: optionalNullableTracking,
    tracking_carrier: optionalNullableTracking,
  })
  .refine(
    (d) =>
      d.status !== undefined ||
      d.tracking_code !== undefined ||
      d.tracking_carrier !== undefined,
    "No fields to update",
  );

export type AdminOrderPatchInput = z.infer<typeof adminOrderPatchSchema>;

export const orderTrackQuerySchema = z.object({
  order: z.string().trim().min(1).max(40),
  email: emailSchema,
});

export const adminOrdersQuerySchema = z.object({
  q: z.string().trim().max(120).optional(),
  status: z.enum(ORDER_STATUSES).optional().catch(undefined),
  from: z.string().trim().max(32).optional(),
  to: z.string().trim().max(32).optional(),
  page: z.coerce.number().int().min(1).max(1000).catch(1),
});
