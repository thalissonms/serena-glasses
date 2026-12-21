import { NextResponse } from "next/server";
import { variantCreateSchema } from "@features/admin/schemas/variantCreate.schema";
import { uniqueVariantCode } from "@features/admin/services/productCode.service";
import { withAdmin } from "@shared/lib/auth/withAdmin";
import { getSupabaseServer } from "@shared/lib/supabase/server";
import { dbIdSchema } from "@shared/schemas/primitives.schema";

export const POST = withAdmin<{ id: string }>(async (req, { params }) => {
  const { id } = await params;
  if (!dbIdSchema.safeParse(id).success) {
    return NextResponse.json({ error: "Invalid product ID" }, { status: 400 });
  }
  const body = await req.json().catch(() => null);
  if (!body || typeof body !== "object") {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const parsed = variantCreateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed", issues: parsed.error.issues },
      { status: 400 },
    );
  }

  const { data: product } = await getSupabaseServer()
    .from("products")
    .select("id, code")
    .eq("id", id)
    .maybeSingle();

  if (!product) {
    return NextResponse.json({ error: "Produto não encontrado" }, { status: 404 });
  }

  const variantCode = product.code
    ? await uniqueVariantCode(product.code, parsed.data.color_name)
    : null;

  const { data, error } = await getSupabaseServer()
    .from("product_variants")
    .insert({
      product_id: id,
      ...parsed.data,
      ...(variantCode ? { variant_code: variantCode } : {}),
      stock_quantity: 0,
    })
    .select("id, color_name, color_hex, in_stock, variant_code")
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json(data, { status: 201 });
});
