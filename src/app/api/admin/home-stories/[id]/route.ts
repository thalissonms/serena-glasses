/**
 * Endpoints `PATCH`/`DELETE /api/admin/home-stories/[id]` — atualiza ou remove story e sua mídia no Storage.
 */
import { NextResponse } from "next/server";
import { homeStoryPatchSchema } from "@features/admin/schemas/homeStory.schema";
import { withAdmin } from "@shared/lib/auth/withAdmin";
import { getSupabaseServer } from "@shared/lib/supabase/server";
import { dbIdSchema } from "@shared/schemas/primitives.schema";

function storagePathFromStoryUrl(url: string | null | undefined): string | null {
  if (!url) return null;
  const marker = "/object/public/home-stories/";
  const idx = url.indexOf(marker);
  return idx >= 0 ? url.slice(idx + marker.length) : null;
}

export const PATCH = withAdmin<{ id: string }>(async (req, { params }) => {
  const { id } = await params;
  if (!dbIdSchema.safeParse(id).success) {
    return NextResponse.json({ error: "Invalid ID" }, { status: 400 });
  }

  const body = await req.json().catch(() => null);
  if (!body || typeof body !== "object") {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const parsed = homeStoryPatchSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed", issues: parsed.error.issues },
      { status: 400 },
    );
  }

  const { error } = await getSupabaseServer()
    .from("home_stories")
    .update(parsed.data)
    .eq("id", id);

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ ok: true });
});

export const DELETE = withAdmin<{ id: string }>(async (_req, { params }) => {
  const { id } = await params;
  if (!dbIdSchema.safeParse(id).success) {
    return NextResponse.json({ error: "Invalid ID" }, { status: 400 });
  }

  const supabase = getSupabaseServer();
  const { data: story } = await supabase
    .from("home_stories")
    .select("id, media_url")
    .eq("id", id)
    .maybeSingle();

  if (!story) {
    return NextResponse.json({ error: "Story not found" }, { status: 404 });
  }

  const storagePath = storagePathFromStoryUrl(story.media_url);
  if (storagePath) {
    await supabase.storage.from("home-stories").remove([storagePath]);
  }

  const { error } = await supabase.from("home_stories").delete().eq("id", id);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ ok: true });
});
