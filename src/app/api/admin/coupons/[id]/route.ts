/**
 * Route: PATCH/DELETE /api/admin/coupons/[id] — atualiza ou desativa cupom com validação cruzada.
 *
 * Valida UUID do parâmetro, aplica patch parcial e revalida regras cruzadas contra estado mesclado.
 *
 * Usado em: admin/coupons, CouponFormClient, CouponsListClient.
 */
import { NextResponse } from "next/server";
import {
  couponPatchSchema,
  validateMergedCouponState,
} from "@features/admin/schemas/couponCreate.schema";
import { withAdmin } from "@shared/lib/auth/withAdmin";
import { getSupabaseServer } from "@shared/lib/supabase/server";
import { dbIdSchema } from "@shared/schemas/primitives.schema";

export const PATCH = withAdmin<{ id: string }>(async (req, { params }) => {
  const { id } = await params;
  if (!dbIdSchema.safeParse(id).success) {
    return NextResponse.json({ error: "ID de cupom inválido" }, { status: 400 });
  }

  const body = await req.json().catch(() => null);
  if (!body || typeof body !== "object") {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const parsed = couponPatchSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed", issues: parsed.error.issues },
      { status: 400 },
    );
  }

  const db = getSupabaseServer();
  const { data: existing, error: fetchErr } = await db
    .from("coupons")
    .select(
      "discount_type, discount_value, applies_to, applicable_product_ids, applicable_categories, valid_from, valid_until",
    )
    .eq("id", id)
    .maybeSingle();

  if (fetchErr) return NextResponse.json({ error: fetchErr.message }, { status: 500 });
  if (!existing) return NextResponse.json({ error: "Cupom não encontrado" }, { status: 404 });

  const { code: _ignoredCode, ...updateData } = parsed.data;
  void _ignoredCode;

  const mergedError = validateMergedCouponState({ ...existing, ...updateData });
  if (mergedError) {
    return NextResponse.json({ error: mergedError }, { status: 400 });
  }

  const { error } = await db.from("coupons").update(updateData).eq("id", id);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  return NextResponse.json({ ok: true });
});

export const DELETE = withAdmin<{ id: string }>(async (_req, { params }) => {
  const { id } = await params;
  if (!dbIdSchema.safeParse(id).success) {
    return NextResponse.json({ error: "ID de cupom inválido" }, { status: 400 });
  }

  const { error } = await getSupabaseServer()
    .from("coupons")
    .update({ active: false })
    .eq("id", id);

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ ok: true });
});
