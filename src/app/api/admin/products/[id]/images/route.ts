/**
 * Route: POST /api/admin/products/[id]/images — valida ID, produto e upload de imagem.
 *
 * Verifica dbIdSchema e existência do produto no banco antes de gravar no Supabase Storage.
 *
 * Usado em: admin/products/[id] aba de imagens.
 */
import { NextResponse } from "next/server";
import { withAdmin } from "@shared/lib/auth/withAdmin";
import { getSupabaseServer } from "@shared/lib/supabase/server";
import { dbIdSchema } from "@shared/schemas/primitives.schema";
import { validateUploadContent } from "@shared/utils/validateUpload";

export const POST = withAdmin<{ id: string }>(async (req, { params }) => {
  const { id } = await params;
  if (!dbIdSchema.safeParse(id).success) {
    return NextResponse.json({ error: "ID de produto inválido" }, { status: 400 });
  }

  const formData = await req.formData().catch(() => null);
  if (!formData) return NextResponse.json({ error: "Invalid form data" }, { status: 400 });

  const validated = await validateUploadContent(formData.get("file"), {
    allowedTypes: ["image/jpeg", "image/png", "image/webp"],
    maxBytes: 5 * 1024 * 1024,
  });
  if (!validated.ok) return validated.response;

  const supabase = getSupabaseServer();
  const { data: product, error: prodErr } = await supabase
    .from("products")
    .select("id")
    .eq("id", id)
    .maybeSingle();

  if (prodErr) return NextResponse.json({ error: prodErr.message }, { status: 500 });
  if (!product) return NextResponse.json({ error: "Produto não encontrado" }, { status: 404 });

  const { data: existing } = await supabase
    .from("product_images")
    .select("position")
    .eq("product_id", id)
    .order("position", { ascending: false })
    .limit(1);

  const nextPosition = existing && existing.length > 0 ? (existing[0].position ?? 0) + 1 : 0;
  const path = `${id}/${Date.now()}-${Math.random().toString(36).slice(2)}.${validated.ext}`;

  const { error: storageError } = await supabase.storage
    .from("product-images")
    .upload(path, validated.bytes, { contentType: validated.mime, upsert: false });

  if (storageError) return NextResponse.json({ error: storageError.message }, { status: 500 });

  const { data: urlData } = supabase.storage.from("product-images").getPublicUrl(path);
  const { data, error: dbError } = await supabase
    .from("product_images")
    .insert({ product_id: id, url: urlData.publicUrl, alt: null, position: nextPosition })
    .select("id, url, alt, position")
    .single();

  if (dbError) {
    await supabase.storage.from("product-images").remove([path]);
    return NextResponse.json({ error: dbError.message }, { status: 500 });
  }

  return NextResponse.json(data, { status: 201 });
});
