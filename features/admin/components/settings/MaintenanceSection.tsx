/**
 * Component: MaintenanceSection — configuração do modo manutenção da loja.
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
  maintenanceFormSchema,
  type MaintenanceFormValues,
} from "@features/admin/schemas/siteSettingsForm.schema";
import { toDatetimeLocal } from "@features/admin/utils/datetimeInputs";
import type { SettingValue } from "@shared/schemas/siteSettings.schema";

export function MaintenanceSection({ raw }: { raw?: SettingValue<"maintenance"> | null }) {
  const defaults = parseSettings(raw, {
    enabled: false,
    message_pt: "Estamos em manutenção. Voltamos já!",
    message_en: "",
    message_es: "",
    expected_return: null as string | null,
  });

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm<MaintenanceFormValues>({
    resolver: zodResolver(maintenanceFormSchema),
    defaultValues: {
      enabled: defaults.enabled,
      message_pt: defaults.message_pt,
      message_en: defaults.message_en ?? "",
      message_es: defaults.message_es ?? "",
      expected_return: toDatetimeLocal(defaults.expected_return),
    },
  });

  const [saving, setSaving] = useState(false);
  const enabled = watch("enabled");

  async function onSubmit(data: MaintenanceFormValues) {
    setSaving(true);
    try {
      const parsedReturn = data.expected_return ? new Date(data.expected_return).toISOString() : null;
      await patchSetting("maintenance", {
        enabled: data.enabled,
        message_pt: data.message_pt,
        message_en: data.message_en || undefined,
        message_es: data.message_es || undefined,
        expected_return: parsedReturn,
      });
      toast.success("Modo manutenção salvo");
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
        label="Ativar página de manutenção para visitantes"
      />
      <div>
        <label className={labelCls}>Mensagem PT</label>
        <input {...register("message_pt")} className={inputCls} maxLength={200} />
        {errors.message_pt && <p className={errorCls}>{errors.message_pt.message}</p>}
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className={labelCls}>Mensagem EN</label>
          <input {...register("message_en")} className={inputCls} maxLength={200} />
        </div>
        <div>
          <label className={labelCls}>Mensagem ES</label>
          <input {...register("message_es")} className={inputCls} maxLength={200} />
        </div>
      </div>
      <div>
        <label className={labelCls}>Previsão de retorno (opcional)</label>
        <input {...register("expected_return")} type="datetime-local" className={inputCls} />
        <p className={helperCls}>Administradores logados continuam visualizando a loja normalmente</p>
      </div>
      <SaveButton saving={saving} />
    </form>
  );
}
