/**
 * Endpoint `POST /api/admin/site-highlight/upload` — valida magic bytes e envia imagem de destaque.
 */
import { NextResponse } from "next/server";
import { withAdmin } from "@shared/lib/auth/withAdmin";
import { getSupabaseServer } from "@shared/lib/supabase/server";
import { validateUploadContent } from "@shared/utils/validateUpload";

const IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif"];
const MAX_IMAGE = 20 * 1024 * 1024;

export const POST = withAdmin(async (req) => {
  const formData = await req.formData().catch(() => null);
  if (!formData) return NextResponse.json({ error: "Invalid form data" }, { status: 400 });

  const validated = await validateUploadContent(formData.get("file"), {
    allowedTypes: IMAGE_TYPES,
    maxBytes: MAX_IMAGE,
  });
  if (!validated.ok) return validated.response;

  const path = `${Date.now()}-${Math.random().toString(36).slice(2)}.${validated.ext}`;
  const { error: storageError } = await getSupabaseServer().storage
    .from("site-highlights")
    .upload(path, validated.bytes, { contentType: validated.mime, upsert: false });

  if (storageError) return NextResponse.json({ error: storageError.message }, { status: 500 });

  const { data: urlData } = getSupabaseServer().storage.from("site-highlights").getPublicUrl(path);
  return NextResponse.json({ url: urlData.publicUrl, path }, { status: 201 });
});
