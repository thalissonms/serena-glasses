/**
 * Component: FreeShippingSection — formulário de configuração de frete grátis por valor mínimo.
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
  ToggleField,
} from "@features/admin/components/settings/SettingsShared";
import {
  freeShippingFormSchema,
  type FreeShippingFormValues,
} from "@features/admin/schemas/siteSettingsForm.schema";
import type { SettingValue } from "@shared/schemas/siteSettings.schema";

export function FreeShippingSection({ raw }: { raw?: SettingValue<"free_shipping"> | null }) {
  const defaults = parseSettings(raw, {
    enabled: false,
    threshold_cents: 29900,
    label_pt: "Frete grátis acima de R$ 299",
    label_en: "",
    label_es: "",
  });

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm<FreeShippingFormValues>({
    resolver: zodResolver(freeShippingFormSchema),
    defaultValues: {
      enabled: defaults.enabled,
      threshold_brl: defaults.threshold_cents / 100,
      label_pt: defaults.label_pt,
      label_en: defaults.label_en ?? "",
      label_es: defaults.label_es ?? "",
    },
  });

  const [saving, setSaving] = useState(false);
  const enabled = watch("enabled");

  async function onSubmit(data: FreeShippingFormValues) {
    setSaving(true);
    try {
      await patchSetting("free_shipping", {
        enabled: data.enabled,
        threshold_cents: Math.round(data.threshold_brl * 100),
        label_pt: data.label_pt,
        label_en: data.label_en || undefined,
        label_es: data.label_es || undefined,
      });
      toast.success("Frete grátis salvo");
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
        label="Frete grátis por valor mínimo ativo"
      />
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className={labelCls}>Valor mínimo (R$)</label>
          <input
            {...register("threshold_brl", { valueAsNumber: true })}
            type="number"
            step="0.01"
            min={0}
            className={inputCls}
          />
          {errors.threshold_brl && <p className={errorCls}>{errors.threshold_brl.message}</p>}
          <p className={helperCls}>Pedidos iguais ou acima deste subtotal recebem frete R$ 0</p>
        </div>
        <div>
          <label className={labelCls}>Texto promocional (PT)</label>
          <input {...register("label_pt")} className={inputCls} maxLength={80} />
          {errors.label_pt && <p className={errorCls}>{errors.label_pt.message}</p>}
        </div>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className={labelCls}>Texto (EN)</label>
          <input {...register("label_en")} className={inputCls} maxLength={80} />
        </div>
        <div>
          <label className={labelCls}>Texto (ES)</label>
          <input {...register("label_es")} className={inputCls} maxLength={80} />
        </div>
      </div>
      <SaveButton saving={saving} />
    </form>
  );
}
