/**
 * Component: InstallmentsSection — regra global de parcelamento sem juros por valor de carrinho.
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
  installmentsFormSchema,
  type InstallmentsFormValues,
} from "@features/admin/schemas/siteSettingsForm.schema";
import type { SettingValue } from "@shared/schemas/siteSettings.schema";

export function InstallmentsSection({ raw }: { raw?: SettingValue<"installments_bulk"> | null }) {
  const defaults = parseSettings(raw, {
    enabled: false,
    threshold_cents: 0,
    installments: 1,
  });

  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue,
    watch,
  } = useForm<InstallmentsFormValues>({
    resolver: zodResolver(installmentsFormSchema),
    defaultValues: {
      enabled: defaults.enabled,
      threshold_brl: defaults.threshold_cents / 100,
      installments: defaults.installments,
    },
  });

  const [saving, setSaving] = useState(false);
  const enabled = watch("enabled");

  async function onSubmit(data: InstallmentsFormValues) {
    setSaving(true);
    try {
      await patchSetting("installments_bulk", {
        enabled: data.enabled,
        threshold_cents: Math.round(data.threshold_brl * 100),
        installments: data.installments,
      });
      toast.success("Parcelamento salvo");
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
        label="Parcelamento em massa ativo"
      />
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className={labelCls}>Acima de (R$)</label>
          <input
            {...register("threshold_brl", { valueAsNumber: true })}
            type="number"
            step="0.01"
            min={0}
            className={inputCls}
            placeholder="199.00"
          />
          {errors.threshold_brl && <p className={errorCls}>{errors.threshold_brl.message}</p>}
          <p className={helperCls}>Acima deste valor, aplica o máximo de parcelas abaixo</p>
        </div>
        <div>
          <label className={labelCls}>Máx. parcelas (1-12)</label>
          <input
            {...register("installments", { valueAsNumber: true })}
            type="number"
            min={1}
            max={12}
            className={inputCls}
          />
          {errors.installments && <p className={errorCls}>{errors.installments.message}</p>}
        </div>
      </div>
      <SaveButton saving={saving} />
    </form>
  );
}
