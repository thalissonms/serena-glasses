/**
 * Component: PixelsSection — configuração validada de Meta Pixel, GA4 e TikTok Pixel.
 */
"use client";

import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import {
  errorCls,
  helperCls,
  inputCls,
  labelCls,
  parseSettings,
  patchSetting,
  SaveButton,
} from "@features/admin/components/settings/SettingsShared";
import {
  pixelsFormSchema,
  type PixelsFormValues,
} from "@features/admin/schemas/siteSettingsForm.schema";
import { pixelsSchema, type SettingValue } from "@shared/schemas/siteSettings.schema";

export function PixelsSection({ raw }: { raw?: SettingValue<"pixels"> | null }) {
  const defaults = parseSettings(raw, {
    meta_pixel_id: null as string | null,
    ga4_id: null as string | null,
    tiktok_pixel_id: null as string | null,
  });

  const { register, handleSubmit, setError, formState: { errors } } = useForm<PixelsFormValues>({
    resolver: zodResolver(pixelsFormSchema),
    defaultValues: {
      meta_pixel_id: defaults.meta_pixel_id ?? "",
      ga4_id: defaults.ga4_id ?? "",
      tiktok_pixel_id: defaults.tiktok_pixel_id ?? "",
    },
  });

  const [saving, setSaving] = useState(false);

  async function onSubmit(data: PixelsFormValues) {
    const normalized = {
      meta_pixel_id: data.meta_pixel_id?.trim() ? data.meta_pixel_id.trim() : null,
      ga4_id: data.ga4_id?.trim() ? data.ga4_id.trim().toUpperCase() : null,
      tiktok_pixel_id: data.tiktok_pixel_id?.trim() ? data.tiktok_pixel_id.trim() : null,
    };

    const validated = pixelsSchema.safeParse(normalized);
    if (!validated.success) {
      for (const issue of validated.error.issues) {
        const field = issue.path[0] as keyof PixelsFormValues | undefined;
        if (field) setError(field, { message: "Formato inválido" });
      }
      return;
    }

    setSaving(true);
    try {
      await patchSetting("pixels", validated.data);
      toast.success("Pixels salvos");
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Erro");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div>
        <label className={labelCls}>Meta Pixel ID</label>
        <input {...register("meta_pixel_id")} className={inputCls} placeholder="123456789012345" />
        {errors.meta_pixel_id && <p className={errorCls}>{errors.meta_pixel_id.message}</p>}
        <p className={helperCls}>Deixe vazio para desativar (somente números)</p>
      </div>
      <div>
        <label className={labelCls}>Google Analytics 4 ID</label>
        <input {...register("ga4_id")} className={inputCls} placeholder="G-XXXXXXXXXX" />
        {errors.ga4_id && <p className={errorCls}>{errors.ga4_id.message}</p>}
        <p className={helperCls}>Formato G-XXXXXXXXXX; deixe vazio para desativar</p>
      </div>
      <div>
        <label className={labelCls}>TikTok Pixel ID</label>
        <input {...register("tiktok_pixel_id")} className={inputCls} placeholder="CXXXXXXXXXXXXXXXXX" />
        {errors.tiktok_pixel_id && <p className={errorCls}>{errors.tiktok_pixel_id.message}</p>}
        <p className={helperCls}>Deixe vazio para desativar</p>
      </div>
      <SaveButton saving={saving} />
    </form>
  );
}
