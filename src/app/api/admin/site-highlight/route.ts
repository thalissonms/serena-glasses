/**
 * Endpoints `GET`/`PUT`/`DELETE /api/admin/site-highlight` — lê, atualiza e remove o highlight da home.
 * Valida URLs de imagem via Zod e remove objetos antigos no Storage ao deletar o highlight.
 */
import { NextResponse } from "next/server";
import { siteHighlightPutSchema } from "@features/admin/schemas/siteHighlight.schema";
import { withAdmin } from "@shared/lib/auth/withAdmin";
import { getSupabaseServer } from "@shared/lib/supabase/server";

function storagePathFromHighlightUrl(url: string | null | undefined): string | null {
  if (!url) return null;
  const marker = "/object/public/site-highlights/";
  const idx = url.indexOf(marker);
  return idx >= 0 ? url.slice(idx + marker.length) : null;
}

export const GET = withAdmin(async () => {
  const { data, error } = await getSupabaseServer()
    .from("site_highlight")
    .select("*")
    .eq("id", 1)
    .single();

  if (error && error.code !== "PGRST116") {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json(data || null);
});

export const PUT = withAdmin(async (req) => {
  const body = await req.json().catch(() => null);
  if (!body) return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });

  const parsed = siteHighlightPutSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed", issues: parsed.error.issues },
      { status: 400 },
    );
  }

  const { data, error } = await getSupabaseServer()
    .from("site_highlight")
    .upsert({ id: 1, ...parsed.data })
    .select()
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json(data);
});

export const DELETE = withAdmin(async () => {
  const supabase = getSupabaseServer();
  const { data: existing } = await supabase
    .from("site_highlight")
    .select("image_url_light, image_url_dark")
    .eq("id", 1)
    .maybeSingle();

  const paths = [
    storagePathFromHighlightUrl(existing?.image_url_light),
    storagePathFromHighlightUrl(existing?.image_url_dark),
  ].filter((p): p is string => Boolean(p));

  if (paths.length > 0) {
    await supabase.storage.from("site-highlights").remove(paths);
  }

  const { error } = await supabase.from("site_highlight").delete().eq("id", 1);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  return NextResponse.json({ ok: true });
});
