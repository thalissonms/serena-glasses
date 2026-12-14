/**
 * Component: PopupCaptureSection — formulário do modal de captura de leads e cupom.
 */
"use client";

import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import {
  errorCls,
  inputCls,
  labelCls,
  parseSettings,
  patchSetting,
  SaveButton,
  ToggleField,
} from "@features/admin/components/settings/SettingsShared";
import {
  popupCaptureFormSchema,
  type PopupCaptureFormValues,
} from "@features/admin/schemas/siteSettingsForm.schema";
import type { SettingValue } from "@shared/schemas/siteSettings.schema";

export function PopupCaptureSection({ raw }: { raw?: SettingValue<"popup_capture"> | null }) {
  const defaults = parseSettings(raw, {
    enabled: false,
    title_pt: "",
    description_pt: "",
    primary_label_pt: "",
    secondary_label_pt: "",
    trigger: "exit_intent" as "exit_intent" | "delay" | "scroll" | "manual",
    delay_ms: 5000,
    coupon_code: null as string | null,
    show_once_per_days: 7,
  });

  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue,
    watch,
  } = useForm<PopupCaptureFormValues>({
    resolver: zodResolver(popupCaptureFormSchema),
    defaultValues: {
      enabled: defaults.enabled,
      title_pt: defaults.title_pt,
      description_pt: defaults.description_pt,
      primary_label_pt: defaults.primary_label_pt,
      secondary_label_pt: defaults.secondary_label_pt ?? "",
      trigger: defaults.trigger,
      delay_ms: defaults.delay_ms,
      coupon_code: defaults.coupon_code ?? "",
      show_once_per_days: defaults.show_once_per_days,
    },
  });

  const [saving, setSaving] = useState(false);
  const enabled = watch("enabled");
  const trigger = watch("trigger");

  async function onSubmit(data: PopupCaptureFormValues) {
    setSaving(true);
    try {
      await patchSetting("popup_capture", {
        ...data,
        coupon_code: data.coupon_code || null,
        secondary_label_pt: data.secondary_label_pt || undefined,
      });
      toast.success("Pop-up salvo");
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Erro");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <ToggleField
        checked={enabled}
        onChange={(v) => setValue("enabled", v)}
        label="Pop-up ativo"
      />
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className={labelCls}>Título PT</label>
          <input {...register("title_pt")} className={inputCls} placeholder="Ganhe 10% OFF" />
          {errors.title_pt && <p className={errorCls}>{errors.title_pt.message}</p>}
        </div>
        <div>
          <label className={labelCls}>Gatilho</label>
          <select {...register("trigger")} className={inputCls}>
            <option value="exit_intent">Exit Intent</option>
            <option value="delay">Delay</option>
            <option value="scroll">Scroll</option>
            <option value="manual">Manual</option>
          </select>
        </div>
      </div>
      <div>
        <label className={labelCls}>Descrição PT</label>
        <input
          {...register("description_pt")}
          className={inputCls}
          placeholder="Assine nossa newsletter e receba..."
        />
        {errors.description_pt && <p className={errorCls}>{errors.description_pt.message}</p>}
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className={labelCls}>Label botão primário PT</label>
          <input
            {...register("primary_label_pt")}
            className={inputCls}
            placeholder="Quero meu desconto"
          />
          {errors.primary_label_pt && <p className={errorCls}>{errors.primary_label_pt.message}</p>}
        </div>
        <div>
          <label className={labelCls}>Label botão secundário PT</label>
          <input
            {...register("secondary_label_pt")}
            className={inputCls}
            placeholder="Não, obrigado"
          />
        </div>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {trigger === "delay" && (
          <div>
            <label className={labelCls}>Delay (ms)</label>
            <input
              {...register("delay_ms", { valueAsNumber: true })}
              type="number"
              min={0}
              step={500}
              className={inputCls}
            />
          </div>
        )}
        <div>
          <label className={labelCls}>Cupom (opcional)</label>
          <input
            {...register("coupon_code")}
            className={`${inputCls} uppercase`}
            placeholder="BEMVINDO10"
          />
        </div>
        <div>
          <label className={labelCls}>Exibir 1x a cada (dias)</label>
          <input
            {...register("show_once_per_days", { valueAsNumber: true })}
            type="number"
            min={1}
            className={inputCls}
          />
        </div>
      </div>
      <SaveButton saving={saving} />
    </form>
  );
}
