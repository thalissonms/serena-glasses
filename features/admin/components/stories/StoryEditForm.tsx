/**
 * Component: StoryEditForm — formulário de edição de story existente (produto ou manual).
 */
"use client";

import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { Package } from "lucide-react";
import {
  StoryCommonFields,
  StorySaveRow,
  StoryTextFieldsPanel,
  StoryUploadWidget,
} from "@features/admin/components/stories/StoryFormFields";
import type { HomeStoryPatchInput } from "@features/admin/schemas/homeStory.schema";
import {
  type EditStoryData,
  storyEditSchema,
  storyErrorCls,
  storyPanelCls,
  storyPanelTitleCls,
} from "@features/admin/schemas/storyFormClient.schema";
import { toDatetimeLocal, toISO } from "@features/admin/utils/datetimeInputs";
import type { HomeStoryRow } from "@features/home/types/homeStory.types";

async function patchStory(storyId: string, payload: object) {
  const res = await fetch(`/api/admin/home-stories/${storyId}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    const err = (await res.json().catch(() => ({}))) as { error?: string };
    throw new Error(err.error ?? "Erro");
  }
}

export function EditStoryForm({ story, onSuccess }: { story: HomeStoryRow; onSuccess: () => void }) {
  const [saving, setSaving] = useState(false);
  const { register, handleSubmit, control, formState: { errors } } = useForm<EditStoryData>({
    resolver: zodResolver(storyEditSchema),
    defaultValues: {
      display_order: story.display_order,
      active: story.active,
      starts_at: toDatetimeLocal(story.starts_at),
      ends_at: toDatetimeLocal(story.ends_at),
      media_url: story.media_url ?? "",
      cta_url: story.cta_url ?? "",
      cta_label_pt: story.cta_label_pt ?? "",
      cta_label_en: story.cta_label_en ?? "",
      cta_label_es: story.cta_label_es ?? "",
      title_pt: story.title_pt ?? "",
      title_en: story.title_en ?? "",
      title_es: story.title_es ?? "",
      subtitle_pt: story.subtitle_pt ?? "",
      subtitle_en: story.subtitle_en ?? "",
      subtitle_es: story.subtitle_es ?? "",
      avatar_label: story.avatar_label ?? "",
    },
  });
  const mediaType = (story.media_type ?? "image") as "image" | "video";

  async function onSubmit(data: EditStoryData) {
    setSaving(true);
    try {
      const payload: HomeStoryPatchInput = {
        display_order: data.display_order,
        active: data.active,
        starts_at: toISO(data.starts_at) ?? null,
        ends_at: toISO(data.ends_at) ?? null,
      };
      if (story.kind === "manual") {
        payload.media_url = data.media_url || undefined;
        payload.cta_url = data.cta_url || null;
        payload.cta_label_pt = data.cta_label_pt || undefined;
        payload.cta_label_en = data.cta_label_en || undefined;
        payload.cta_label_es = data.cta_label_es || undefined;
        payload.title_pt = data.title_pt || undefined;
        payload.title_en = data.title_en || undefined;
        payload.title_es = data.title_es || undefined;
        payload.subtitle_pt = data.subtitle_pt || undefined;
        payload.subtitle_en = data.subtitle_en || undefined;
        payload.subtitle_es = data.subtitle_es || undefined;
        payload.avatar_label = data.avatar_label || undefined;
      }
      await patchStory(story.id, payload);
      toast.success("Story atualizado");
      onSuccess();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Falha ao salvar");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      {story.kind === "product" && (
        <div className={storyPanelCls}>
          <div className={storyPanelTitleCls}>Produto (imutável)</div>
          <div className="flex items-center gap-3 py-1">
            <Package size={17} className="text-brand-pink/50" />
            <span className="font-mono text-base text-white/40">product_id: {story.product_id ?? "—"}</span>
          </div>
        </div>
      )}
      {story.kind === "manual" && (
        <>
          <div className={storyPanelCls}>
            <div className={storyPanelTitleCls}>Mídia</div>
            <Controller
              control={control}
              name="media_url"
              render={({ field }) => <StoryUploadWidget value={field.value ?? ""} onChange={field.onChange} mediaType={mediaType} />}
            />
            {errors.media_url && <p className={storyErrorCls}>{errors.media_url.message}</p>}
          </div>
          <StoryTextFieldsPanel registerField={(name) => register(name)} errors={errors} />
        </>
      )}
      <StoryCommonFields
        registerField={(name) => register(name)}
        registerNumberField={(name) => register(name, { valueAsNumber: true })}
        errors={errors}
      />
      <StorySaveRow saving={saving} />
    </form>
  );
}
