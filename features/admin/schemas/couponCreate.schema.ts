/**
 * Schema: couponCreate — validadores Zod v4 de criação e atualização parcial de cupons no admin.
 *
 * Separa couponShape (sem .default()) para impedir sobrescrita silenciosa em PATCH routes.
 *
 * Usado em: api/admin/coupons/route.ts, api/admin/coupons/[id]/route.ts.
 */
import { z } from "zod";
import {
  COUPON_APPLIES_TO,
  COUPON_DISCOUNT_TYPES,
} from "@features/coupons/types/coupon.types";
import { dbIdSchema, optionalIsoDatetimeSchema } from "@shared/schemas/primitives.schema";

const COUPON_CODE_REGEX = /^[A-Z0-9_-]+$/;

const couponShape = z.object({
  code: z
    .string()
    .trim()
    .toUpperCase()
    .min(3, "Mínimo 3 caracteres")
    .max(40, "Máximo 40 caracteres")
    .regex(COUPON_CODE_REGEX, "Use apenas A-Z, 0-9, _ ou -"),
  description: z.string().trim().max(200).nullable().optional(),
  discount_type: z.enum(COUPON_DISCOUNT_TYPES),
  discount_value: z.number().int().nonnegative("Deve ser ≥ 0"),
  max_discount_cents: z.number().int().nonnegative().nullable().optional(),
  min_order_cents: z.number().int().nonnegative(),
  first_purchase_only: z.boolean(),
  free_shipping: z.boolean(),
  applies_to: z.enum(COUPON_APPLIES_TO),
  applicable_product_ids: z.array(dbIdSchema).nullable().optional(),
  applicable_categories: z.array(z.string().trim().min(1)).nullable().optional(),
  usage_limit_total: z.number().int().positive().nullable().optional(),
  usage_limit_per_email: z.number().int().positive(),
  valid_from: optionalIsoDatetimeSchema,
  valid_until: optionalIsoDatetimeSchema.nullable().optional(),
});

interface CouponCrossFieldsInput {
  discount_type?: string;
  discount_value?: number;
  applies_to?: string;
  applicable_product_ids?: string[] | null;
  applicable_categories?: string[] | null;
  valid_from?: string | null;
  valid_until?: string | null;
}

export function collectCouponCrossFieldIssues(
  d: CouponCrossFieldsInput,
): { path: string[]; message: string }[] {
  const issues: { path: string[]; message: string }[] = [];
  if (
    (d.discount_type === "percentage" || d.discount_type === "fixed") &&
    d.discount_value !== undefined &&
    d.discount_value <= 0
  ) {
    issues.push({ path: ["discount_value"], message: "Deve ser maior que 0" });
  }
  if (
    d.discount_type === "percentage" &&
    d.discount_value !== undefined &&
    d.discount_value > 100
  ) {
    issues.push({ path: ["discount_value"], message: "Percentual não pode ser maior que 100" });
  }
  if (
    d.applies_to === "products" &&
    (!d.applicable_product_ids || d.applicable_product_ids.length === 0)
  ) {
    issues.push({ path: ["applicable_product_ids"], message: "Selecione ao menos um produto" });
  }
  if (
    d.applies_to === "categories" &&
    (!d.applicable_categories || d.applicable_categories.length === 0)
  ) {
    issues.push({ path: ["applicable_categories"], message: "Informe ao menos uma categoria" });
  }
  if (d.valid_from && d.valid_until) {
    if (new Date(d.valid_until).getTime() <= new Date(d.valid_from).getTime()) {
      issues.push({
        path: ["valid_until"],
        message: "Validade final deve ser posterior à data inicial",
      });
    }
  }
  return issues;
}

export function applyCouponCrossFieldIssues(
  d: CouponCrossFieldsInput,
  ctx: z.RefinementCtx,
): void {
  for (const issue of collectCouponCrossFieldIssues(d)) {
    ctx.addIssue({ code: "custom", path: issue.path, message: issue.message });
  }
}

export function validateMergedCouponState(merged: CouponCrossFieldsInput): string | null {
  return collectCouponCrossFieldIssues(merged)[0]?.message ?? null;
}

export const couponCreateSchema = couponShape
  .extend({
    min_order_cents: z.number().int().nonnegative().default(0),
    first_purchase_only: z.boolean().default(false),
    free_shipping: z.boolean().default(false),
    applies_to: z.enum(COUPON_APPLIES_TO).default("all"),
    usage_limit_per_email: z.number().int().positive().default(1),
  })
  .superRefine((d, ctx) => applyCouponCrossFieldIssues(d, ctx));

export type CouponCreateInput = z.infer<typeof couponCreateSchema>;

export const couponPatchSchema = couponShape
  .partial()
  .extend({ active: z.boolean().optional() })
  .superRefine((d, ctx) => applyCouponCrossFieldIssues(d, ctx));

export type CouponPatchInput = z.infer<typeof couponPatchSchema>;
