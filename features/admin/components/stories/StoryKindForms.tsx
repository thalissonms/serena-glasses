/**
 * Component: StoryKindForms — formulários de criação (produto ou manual) de stories da home.
 */
"use client";

import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { ImageIcon, Package, VideoIcon } from "lucide-react";
import {
  StoryCommonFields,
  StorySaveRow,
  StoryTextFieldsPanel,
  StoryUploadWidget,
} from "@features/admin/components/stories/StoryFormFields";
import {
  type CreateManualStoryData,
  type CreateProductStoryData,
  storyCreateManualSchema,
  storyCreateProductSchema,
  storyErrorCls,
  storyInputCls,
  storyLabelCls,
  storyPanelCls,
  storyPanelTitleCls,
} from "@features/admin/schemas/storyFormClient.schema";
import { toISO } from "@features/admin/utils/datetimeInputs";

async function createStoryRequest(payload: object) {
  const res = await fetch("/api/admin/home-stories", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    const err = (await res.json().catch(() => ({}))) as { error?: string };
    throw new Error(err.error ?? "Erro desconhecido");
  }
}

export function CreateProductStoryForm({ onSuccess }: { onSuccess: () => void }) {
  const [saving, setSaving] = useState(false);
  const { register, handleSubmit, formState: { errors } } = useForm<CreateProductStoryData>({
    resolver: zodResolver(storyCreateProductSchema),
    defaultValues: { kind: "product", display_order: 0, active: true },
  });

  async function onSubmit(data: CreateProductStoryData) {
    setSaving(true);
    try {
      await createStoryRequest({
        kind: "product",
        product_code: data.product_code.toUpperCase().trim(),
        display_order: data.display_order,
        active: data.active,
        starts_at: toISO(data.starts_at),
        ends_at: toISO(data.ends_at),
      });
      toast.success("Story criado");
      onSuccess();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Falha ao salvar");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div className={storyPanelCls}>
        <div className={storyPanelTitleCls}>Produto</div>
        <div>
          <label className={storyLabelCls}><Package size={13} className="mr-1 inline" />Código do produto *</label>
          <input {...register("product_code")} className={`${storyInputCls} uppercase`} placeholder="ARO-0001" />
          {errors.product_code && <p className={storyErrorCls}>{errors.product_code.message}</p>}
          <p className="mt-1 font-mono text-[12px] text-white/20">O código é convertido para maiúsculas automaticamente.</p>
        </div>
      </div>
      <StoryCommonFields
        registerField={(name) => register(name)}
        registerNumberField={(name) => register(name, { valueAsNumber: true })}
        errors={errors}
      />
      <StorySaveRow saving={saving} />
    </form>
  );
}

export function CreateManualStoryForm({ onSuccess }: { onSuccess: () => void }) {
  const [saving, setSaving] = useState(false);
  const { register, handleSubmit, control, watch, formState: { errors } } = useForm<CreateManualStoryData>({
    resolver: zodResolver(storyCreateManualSchema),
    defaultValues: { kind: "manual", media_type: "image", display_order: 0, active: true, media_url: "" },
  });
  const mediaType = watch("media_type");

  async function onSubmit(data: CreateManualStoryData) {
    setSaving(true);
    try {
      await createStoryRequest({
        kind: "manual",
        media_type: data.media_type,
        media_url: data.media_url,
        cta_url: data.cta_url || undefined,
        cta_label_pt: data.cta_label_pt || undefined,
        cta_label_en: data.cta_label_en || undefined,
        cta_label_es: data.cta_label_es || undefined,
        title_pt: data.title_pt || undefined,
        title_en: data.title_en || undefined,
        title_es: data.title_es || undefined,
        subtitle_pt: data.subtitle_pt || undefined,
        subtitle_en: data.subtitle_en || undefined,
        subtitle_es: data.subtitle_es || undefined,
        avatar_label: data.avatar_label || undefined,
        display_order: data.display_order,
        active: data.active,
        starts_at: toISO(data.starts_at),
        ends_at: toISO(data.ends_at),
      });
      toast.success("Story criado");
      onSuccess();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Falha ao salvar");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div className={storyPanelCls}>
        <div className={storyPanelTitleCls}>Mídia</div>
        <div>
          <label className={storyLabelCls}>Tipo de mídia *</label>
          <div className="flex gap-4">
            {(["image", "video"] as const).map((t) => (
              <label key={t} className="flex cursor-pointer items-center gap-2 select-none">
                <input {...register("media_type")} type="radio" value={t} className="accent-[var(--brand-pink)]" />
                <span className="flex items-center gap-1 font-mono text-base tracking-wider text-white/50 uppercase">
                  {t === "image" ? <ImageIcon size={15} /> : <VideoIcon size={15} />}
                  {t === "image" ? "Imagem" : "Vídeo"}
                </span>
              </label>
            ))}
          </div>
        </div>
        <Controller
          control={control}
          name="media_url"
          render={({ field }) => <StoryUploadWidget value={field.value ?? ""} onChange={field.onChange} mediaType={mediaType} />}
        />
        {errors.media_url && <p className={storyErrorCls}>{errors.media_url.message}</p>}
      </div>
      <StoryTextFieldsPanel registerField={(name) => register(name)} errors={errors} />
      <StoryCommonFields
        registerField={(name) => register(name)}
        registerNumberField={(name) => register(name, { valueAsNumber: true })}
        errors={errors}
      />
      <StorySaveRow saving={saving} />
    </form>
  );
}
