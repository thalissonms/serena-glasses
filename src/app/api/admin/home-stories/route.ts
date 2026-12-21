/**
 * Route: GET/POST /api/admin/home-stories — lista e cria stories da home no Supabase.
 *
 * Usa TablesInsert<"home_stories"> em vez de Record<string, unknown> e valida corpo JSON.
 *
 * Usado em: admin/stories, StoryKindForms.
 */
import { NextResponse } from "next/server";
import { homeStoryCreateSchema } from "@features/admin/schemas/homeStory.schema";
import { getHomeStoriesList } from "@features/admin/services/homeStoriesList.service";
import { withAdmin } from "@shared/lib/auth/withAdmin";
import type { TablesInsert } from "@shared/lib/supabase/database.types";
import { getSupabaseServer } from "@shared/lib/supabase/server";

export const GET = withAdmin(async () => {
  try {
    const items = await getHomeStoriesList();
    return NextResponse.json({ items });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
});

export const POST = withAdmin(async (req) => {
  const body = await req.json().catch(() => null);
  if (!body || typeof body !== "object") {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const parsed = homeStoryCreateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed", issues: parsed.error.issues },
      { status: 400 },
    );
  }

  let insertPayload: TablesInsert<"home_stories">;

  if (parsed.data.kind === "product") {
    const { data: product, error: lookupErr } = await getSupabaseServer()
      .from("products")
      .select("id")
      .eq("code", parsed.data.product_code.toUpperCase())
      .maybeSingle();

    if (lookupErr) {
      return NextResponse.json({ error: lookupErr.message }, { status: 500 });
    }
    if (!product) {
      return NextResponse.json(
        { error: `Produto com código "${parsed.data.product_code}" não encontrado` },
        { status: 404 },
      );
    }

    const { product_code: _code, ...rest } = parsed.data;
    void _code;
    insertPayload = { ...rest, product_id: product.id };
  } else {
    insertPayload = parsed.data;
  }

  const { data: row, error } = await getSupabaseServer()
    .from("home_stories")
    .insert(insertPayload)
    .select()
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json(row, { status: 201 });
});
