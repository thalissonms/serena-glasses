/**
 * Endpoints `GET`/`POST`/`DELETE /api/wishlist` — gerencia lista de desejos por `anonymous_id`.
 */
import { NextRequest, NextResponse } from "next/server";
import {
  wishlistAnonymousIdSchema,
  wishlistMutationSchema,
} from "@features/wishlist/schemas/wishlist.schema";
import { getSupabaseServer } from "@shared/lib/supabase/server";

export async function GET(req: NextRequest) {
  const anonymousId = req.nextUrl.searchParams.get("anonymous_id");
  if (!anonymousId) return NextResponse.json([]);

  const parsedId = wishlistAnonymousIdSchema.safeParse(anonymousId);
  if (!parsedId.success) {
    return NextResponse.json({ error: "Identificador inválido" }, { status: 400 });
  }

  const { data, error } = await getSupabaseServer()
    .from("wishlist_items")
    .select(
      `
      id,
      product_id,
      products (
        id, slug, name, price, compare_at_price,
        product_images (url, alt, position)
      )
    `,
    )
    .eq("anonymous_id", parsedId.data);

  if (error) {
    console.error("[wishlist/GET] db error:", error.message);
    return NextResponse.json({ error: "Erro ao carregar wishlist" }, { status: 500 });
  }
  return NextResponse.json(data ?? []);
}

export async function POST(req: NextRequest) {
  const rawBody = await req.json().catch(() => null);
  const parsed = wishlistMutationSchema.safeParse(rawBody);
  if (!parsed.success) {
    return NextResponse.json({ error: "Parâmetros inválidos" }, { status: 400 });
  }

  const { anonymous_id, product_id } = parsed.data;
  const supabase = getSupabaseServer();

  const { data: existing } = await supabase
    .from("wishlist_items")
    .select("id")
    .eq("anonymous_id", anonymous_id)
    .eq("product_id", product_id)
    .maybeSingle();

  if (existing) return NextResponse.json({ ok: true });

  const { error } = await supabase.from("wishlist_items").insert({ anonymous_id, product_id });
  if (error) {
    console.error("[wishlist/POST] db error:", error.message);
    return NextResponse.json({ error: "Erro ao salvar item" }, { status: 500 });
  }
  return NextResponse.json({ ok: true });
}

export async function DELETE(req: NextRequest) {
  const rawBody = await req.json().catch(() => null);
  const parsed = wishlistMutationSchema.safeParse(rawBody);
  if (!parsed.success) {
    return NextResponse.json({ error: "Parâmetros inválidos" }, { status: 400 });
  }

  const { anonymous_id, product_id } = parsed.data;
  const { error } = await getSupabaseServer()
    .from("wishlist_items")
    .delete()
    .eq("anonymous_id", anonymous_id)
    .eq("product_id", product_id);

  if (error) {
    console.error("[wishlist/DELETE] db error:", error.message);
    return NextResponse.json({ error: "Erro ao remover item" }, { status: 500 });
  }
  return NextResponse.json({ ok: true });
}
