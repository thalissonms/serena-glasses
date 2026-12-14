/**
 * Types: coupon — contratos canônicos de cupom, validação, listagem e formulário admin.
 *
 * Centraliza enums, type guards e DTOs antes espalhados em componentes admin e APIs.
 *
 * Usado em: couponValidation.service, couponsList.service, api/checkout/coupon/validate, coupons/*.
 */

export const COUPON_DISCOUNT_TYPES = ["percentage", "fixed", "free_shipping"] as const;

export type CouponDiscountType = (typeof COUPON_DISCOUNT_TYPES)[number];

export function isCouponDiscountType(value: unknown): value is CouponDiscountType {
  return typeof value === "string" && (COUPON_DISCOUNT_TYPES as readonly string[]).includes(value);
}

export const COUPON_APPLIES_TO = ["all", "products", "categories"] as const;

export type CouponAppliesTo = (typeof COUPON_APPLIES_TO)[number];

export function isCouponAppliesTo(value: unknown): value is CouponAppliesTo {
  return typeof value === "string" && (COUPON_APPLIES_TO as readonly string[]).includes(value);
}

export interface CouponInterface {
  id: string;
  code: string;
  description: string | null;
  discount_type: CouponDiscountType;
  discount_value: number;
  max_discount_cents: number | null;
  min_order_cents: number;
  first_purchase_only: boolean;
  free_shipping: boolean;
  applies_to: CouponAppliesTo;
  applicable_product_ids: string[] | null;
  applicable_categories: string[] | null;
  usage_limit_total: number | null;
  usage_limit_per_email: number;
  valid_from: string;
  valid_until: string | null;
  active: boolean;
  created_at: string;
  updated_at: string;
}

export interface AppliedCouponInterface {
  coupon_id: string;
  code: string;
  discount_type: CouponDiscountType;
  discount_value: number;
  discount_applied_cents: number;
  free_shipping?: boolean;
}

export interface CouponWithUsageInterface extends CouponInterface {
  usage_count: number;
}

export interface CouponRow {
  id: string;
  code: string;
  description: string | null;
  discount_type: CouponDiscountType;
  discount_value: number;
  max_discount_cents: number | null;
  min_order_cents: number;
  first_purchase_only: boolean;
  free_shipping?: boolean;
  applies_to: CouponAppliesTo;
  usage_limit_total: number | null;
  usage_limit_per_email: number;
  valid_from: string | null;
  valid_until: string | null;
  active: boolean;
  created_at: string;
  usage_count: number;
}

export interface CouponProductOption {
  id: string;
  name: string;
  code: string | null;
}

export interface CouponCategoryOption {
  slug: string;
  name_pt: string;
}

export type ProductOption = CouponProductOption;
export type CategoryOption = CouponCategoryOption;

export interface CouponInitialData {
  id?: string;
  code?: string;
  description?: string | null;
  discount_type?: CouponDiscountType;
  discount_value?: number;
  max_discount_cents?: number | null;
  min_order_cents?: number;
  first_purchase_only?: boolean;
  free_shipping?: boolean;
  applies_to?: CouponAppliesTo;
  applicable_product_ids?: string[] | null;
  applicable_categories?: string[] | null;
  usage_limit_total?: number | null;
  usage_limit_per_email?: number;
  valid_from?: string | null;
  valid_until?: string | null;
  active?: boolean;
}

export type CouponValidationResult =
  | { ok: true; coupon: AppliedCouponInterface }
  | { ok: false; error: string };

export type CouponValidateApiResponse =
  | {
      ok: true;
      coupon_id: string;
      code: string;
      discount_applied_cents: number;
      discount_type: CouponDiscountType;
      discount_value: number;
      free_shipping: boolean;
    }
  | { ok: false; error: string };
