/**
 * Endpoints `POST`/`DELETE /api/admin/products/[id]/video` — valida magic bytes e gerencia vídeo do produto.
 */
import { NextResponse } from "next/server";
import { withAdmin } from "@shared/lib/auth/withAdmin";
import { getSupabaseServer } from "@shared/lib/supabase/server";
import { dbIdSchema } from "@shared/schemas/primitives.schema";
import { validateUploadContent } from "@shared/utils/validateUpload";

function storagePathFromUrl(url: string): string {
  const marker = "/object/public/product-videos/";
  const idx = url.indexOf(marker);
  return idx >= 0 ? url.slice(idx + marker.length) : "";
}

export const POST = withAdmin<{ id: string }>(async (req, { params }) => {
  const { id } = await params;
  if (!dbIdSchema.safeParse(id).success) {
    return NextResponse.json({ error: "ID de produto inválido" }, { status: 400 });
  }

  const formData = await req.formData().catch(() => null);
  if (!formData) return NextResponse.json({ error: "Invalid form data" }, { status: 400 });

  const validated = await validateUploadContent(formData.get("file"), {
    allowedTypes: ["video/mp4", "video/webm"],
    maxBytes: 50 * 1024 * 1024,
  });
  if (!validated.ok) return validated.response;

  const { data: product, error: prodErr } = await getSupabaseServer()
    .from("products")
    .select("id, video_url")
    .eq("id", id)
    .maybeSingle();

  if (prodErr) return NextResponse.json({ error: prodErr.message }, { status: 500 });
  if (!product) return NextResponse.json({ error: "Produto não encontrado" }, { status: 404 });

  if (product.video_url) {
    const oldPath = storagePathFromUrl(product.video_url);
    if (oldPath) await getSupabaseServer().storage.from("product-videos").remove([oldPath]);
  }

  const path = `${id}/${Date.now()}.${validated.ext}`;
  const { error: storageError } = await getSupabaseServer().storage
    .from("product-videos")
    .upload(path, validated.bytes, { contentType: validated.mime, upsert: true });

  if (storageError) return NextResponse.json({ error: storageError.message }, { status: 500 });

  const { data: urlData } = getSupabaseServer().storage.from("product-videos").getPublicUrl(path);
  const { error } = await getSupabaseServer()
    .from("products")
    .update({ video_url: urlData.publicUrl })
    .eq("id", id);

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ url: urlData.publicUrl }, { status: 201 });
});

export const DELETE = withAdmin<{ id: string }>(async (_req, { params }) => {
  const { id } = await params;
  if (!dbIdSchema.safeParse(id).success) {
    return NextResponse.json({ error: "ID de produto inválido" }, { status: 400 });
  }
  const { data: product } = await getSupabaseServer()
    .from("products")
    .select("video_url")
    .eq("id", id)
    .maybeSingle();

  if (product?.video_url) {
    const path = storagePathFromUrl(product.video_url);
    if (path) await getSupabaseServer().storage.from("product-videos").remove([path]);
  }

  const { error } = await getSupabaseServer()
    .from("products")
    .update({ video_url: null })
    .eq("id", id);

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ ok: true });
});
