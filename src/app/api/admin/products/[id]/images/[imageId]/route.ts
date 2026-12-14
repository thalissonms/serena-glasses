/**
 * Endpoints `PATCH`/`DELETE /api/admin/products/[id]/images/[imageId]` — edita ou remove imagem do produto.
 */
import { NextResponse } from "next/server";
import { imagePatchSchema } from "@features/admin/schemas/productImage.schema";
import { withAdmin } from "@shared/lib/auth/withAdmin";
import { getSupabaseServer } from "@shared/lib/supabase/server";
import { dbIdSchema } from "@shared/schemas/primitives.schema";

function storagePathFromUrl(url: string): string {
  const marker = "/object/public/product-images/";
  const idx = url.indexOf(marker);
  return idx >= 0 ? url.slice(idx + marker.length) : "";
}

export const PATCH = withAdmin<{ id: string; imageId: string }>(async (req, { params }) => {
  const { id, imageId } = await params;
  if (!dbIdSchema.safeParse(id).success || !dbIdSchema.safeParse(imageId).success) {
    return NextResponse.json({ error: "Invalid ID" }, { status: 400 });
  }
  const body = await req.json().catch(() => null);
  if (!body || typeof body !== "object") {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const parsed = imagePatchSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed", issues: parsed.error.issues },
      { status: 400 },
    );
  }

  const { error } = await getSupabaseServer()
    .from("product_images")
    .update(parsed.data)
    .eq("id", imageId)
    .eq("product_id", id);

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ ok: true });
});

export const DELETE = withAdmin<{ id: string; imageId: string }>(async (_req, { params }) => {
  const { id, imageId } = await params;
  if (!dbIdSchema.safeParse(id).success || !dbIdSchema.safeParse(imageId).success) {
    return NextResponse.json({ error: "Invalid ID" }, { status: 400 });
  }

  const { data: image } = await getSupabaseServer()
    .from("product_images")
    .select("url")
    .eq("id", imageId)
    .eq("product_id", id)
    .single();

  if (!image) return NextResponse.json({ error: "Image not found" }, { status: 404 });

  const storagePath = storagePathFromUrl(image.url);
  if (storagePath) {
    await getSupabaseServer().storage.from("product-images").remove([storagePath]);
  }

  const { error } = await getSupabaseServer()
    .from("product_images")
    .delete()
    .eq("id", imageId)
    .eq("product_id", id);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  return NextResponse.json({ ok: true });
});
