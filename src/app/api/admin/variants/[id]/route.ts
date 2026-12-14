import { NextResponse } from "next/server";
import { variantPatchSchema } from "@features/admin/schemas/variantEdit.schema";
import { withAdmin } from "@shared/lib/auth/withAdmin";
import { getSupabaseServer } from "@shared/lib/supabase/server";
import { dbIdSchema } from "@shared/schemas/primitives.schema";

export const PATCH = withAdmin<{ id: string }>(async (req, { params }) => {
  const { id } = await params;
  if (!dbIdSchema.safeParse(id).success) {
    return NextResponse.json({ error: "Invalid variant ID" }, { status: 400 });
  }
  const body = await req.json().catch(() => null);
  if (!body || typeof body !== "object") {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const parsed = variantPatchSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed", issues: parsed.error.issues },
      { status: 400 },
    );
  }

  if (Object.keys(parsed.data).length === 0) {
    return NextResponse.json({ error: "No fields to update" }, { status: 400 });
  }

  const { error } = await getSupabaseServer()
    .from("product_variants")
    .update(parsed.data)
    .eq("id", id);

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ ok: true });
});

export const DELETE = withAdmin<{ id: string }>(async (_req, { params }) => {
  const { id } = await params;
  if (!dbIdSchema.safeParse(id).success) {
    return NextResponse.json({ error: "Invalid variant ID" }, { status: 400 });
  }

  const { count } = await getSupabaseServer()
    .from("order_items")
    .select("id", { count: "exact", head: true })
    .eq("variant_id", id);

  if (count && count > 0) {
    return NextResponse.json(
      { error: "Variante possui pedidos vinculados e não pode ser excluída." },
      { status: 409 },
    );
  }

  const { error } = await getSupabaseServer().from("product_variants").delete().eq("id", id);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  return NextResponse.json({ ok: true });
});
