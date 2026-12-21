/**
 * Route: POST /api/admin/home-stories/upload — valida magic bytes e envia mídia para home-stories.
 *
 * Valida `kind` ("image" | "video") e entrada `File` sem casts inseguros.
 *
 * Usado em: StoryUploadWidget.
 */
import { NextResponse } from "next/server";
import { withAdmin } from "@shared/lib/auth/withAdmin";
import { getSupabaseServer } from "@shared/lib/supabase/server";
import { validateUploadContent } from "@shared/utils/validateUpload";

const IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif"];
const VIDEO_TYPES = ["video/mp4", "video/webm", "video/quicktime"];
const MAX_IMAGE = 8 * 1024 * 1024;
const MAX_VIDEO = 80 * 1024 * 1024;

export const POST = withAdmin(async (req) => {
  const formData = await req.formData().catch(() => null);
  if (!formData) return NextResponse.json({ error: "Invalid form data" }, { status: 400 });

  const file = formData.get("file");
  const rawKind = formData.get("kind");
  const kind = typeof rawKind === "string" ? rawKind : "image";
  if (kind !== "image" && kind !== "video") {
    return NextResponse.json({ error: "Tipo de mídia inválido" }, { status: 400 });
  }
  const isImage = kind === "image";

  const validated = await validateUploadContent(file, {
    allowedTypes: isImage ? IMAGE_TYPES : VIDEO_TYPES,
    maxBytes: isImage ? MAX_IMAGE : MAX_VIDEO,
  });
  if (!validated.ok) return validated.response;

  const path = `${Date.now()}-${Math.random().toString(36).slice(2)}.${validated.ext}`;
  const { error: storageError } = await getSupabaseServer().storage
    .from("home-stories")
    .upload(path, validated.bytes, { contentType: validated.mime, upsert: false });

  if (storageError) return NextResponse.json({ error: storageError.message }, { status: 500 });

  const { data: urlData } = getSupabaseServer().storage.from("home-stories").getPublicUrl(path);
  return NextResponse.json({ url: urlData.publicUrl, path }, { status: 201 });
});
