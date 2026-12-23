/**
 * Schema: ordersAdmin — validadores Zod v4 para filtros, exportação CSV, clientes, analytics e patch de pedido.
 *
 * Estende validações de pedidos no painel admin sem alterar schemas compartilhados da vitrine.
 *
 * Usado em: páginas e APIs de /admin/{orders,analytics,customers} e /api/admin/orders/**.
 */
import { z } from "zod";
import { ORDER_STATUSES } from "@features/orders/consts/orders.const";
import { brPhoneSchema } from "@shared/schemas/primitives.schema";

export const PAYMENT_METHOD_FILTER_VALUES = [
  "pix",
  "card",
  "boleto",
  "boleto_bancario",
  "mercadopago",
] as const;

export const ANALYTICS_PERIOD_VALUES = ["7d", "30d", "90d", "total"] as const;

export const CUSTOMER_SORT_KEYS = ["total_spent", "confirmed_orders", "last_order_at"] as const;

const ISO_DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;

const optionalIsoDateFilter = z
  .string()
  .trim()
  .regex(ISO_DATE_REGEX)
  .optional()
  .catch(undefined);

const optionalNullableTracking = z.preprocess(
  (v) => (typeof v === "string" && v.trim() === "" ? null : v),
  z.string().trim().max(120).nullable().optional(),
);

const optionalNullablePhone = z.preprocess(
  (v) => (typeof v === "string" && v.trim() === "" ? null : v),
  brPhoneSchema.nullable().optional(),
);

export const adminOrdersExportQuerySchema = z.object({
  q: z.string().trim().max(120).optional(),
  status: z.enum(ORDER_STATUSES).optional().catch(undefined),
  payment_method: z.enum(PAYMENT_METHOD_FILTER_VALUES).optional().catch(undefined),
  from: optionalIsoDateFilter,
  to: optionalIsoDateFilter,
});

export type AdminOrdersExportQuery = z.infer<typeof adminOrdersExportQuerySchema>;

export const adminOrdersListQuerySchema = adminOrdersExportQuerySchema.extend({
  page: z.coerce.number().int().min(1).max(1000).catch(1),
});

export type AdminOrdersListQuery = z.infer<typeof adminOrdersListQuerySchema>;

export const adminOrderDetailPatchSchema = z
  .object({
    status: z.enum(ORDER_STATUSES).optional(),
    tracking_code: optionalNullableTracking,
    tracking_carrier: optionalNullableTracking,
    phone: optionalNullablePhone,
  })
  .refine(
    (d) =>
      d.status !== undefined ||
      d.tracking_code !== undefined ||
      d.tracking_carrier !== undefined ||
      d.phone !== undefined,
    "No fields to update",
  );

export type AdminOrderDetailPatchInput = z.infer<typeof adminOrderDetailPatchSchema>;

export const analyticsPeriodSchema = z.enum(ANALYTICS_PERIOD_VALUES).catch("30d");

export const customersListQuerySchema = z.object({
  q: z.string().trim().max(120).optional(),
  sort: z.enum(CUSTOMER_SORT_KEYS).catch("total_spent"),
  dir: z.enum(["asc", "desc"]).catch("desc"),
  page: z.coerce.number().int().min(1).max(1000).catch(1),
});

export type CustomersListQuery = z.infer<typeof customersListQuerySchema>;
