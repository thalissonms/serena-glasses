import { NextRequest, NextResponse } from "next/server";
import { couponApplySchema } from "@features/checkout/schemas/couponApply.schema";
import { validateCoupon } from "@features/coupons/services/couponValidation.service";
import type { CouponValidateApiResponse } from "@features/coupons/types/coupon.types";

export async function POST(request: NextRequest) {
  const body = await request.json().catch(() => null);
  if (!body || typeof body !== "object") {
    return NextResponse.json<CouponValidateApiResponse>({ ok: false, error: "Invalid body" }, { status: 400 });
  }

  const parsed = couponApplySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json<CouponValidateApiResponse>({ ok: false, error: "Dados inválidos" }, { status: 400 });
  }

  const result = await validateCoupon(parsed.data);

  if (!result.ok) {
    return NextResponse.json<CouponValidateApiResponse>({ ok: false, error: result.error });
  }

  return NextResponse.json<CouponValidateApiResponse>({
    ok: true,
    coupon_id: result.coupon.coupon_id,
    code: result.coupon.code,
    discount_applied_cents: result.coupon.discount_applied_cents,
    discount_type: result.coupon.discount_type,
    discount_value: result.coupon.discount_value,
    free_shipping: Boolean(result.coupon.free_shipping),
  });
}
