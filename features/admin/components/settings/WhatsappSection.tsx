"use client";
/**
 * Component: WhatsappSection — configuração do botão flutuante do WhatsApp na loja.
 *
 * Persiste `site_settings.whatsapp` via PATCH validado e opcionalmente emite alterações
 * de telefone e mensagem para sincronizar o preview `wa.me` em tempo real.
 *
 * Usado em: features/admin/components/integrations/WhatsappIntegrationClient.tsx.
 */

import { useEffect, useState } from "react";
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
  whatsappFormSchema,
  type WhatsappFormValues,
} from "@features/admin/schemas/siteSettingsForm.schema";
import type { SettingValue } from "@shared/schemas/siteSettings.schema";

interface WhatsappSectionProps {
  raw?: SettingValue<"whatsapp"> | null;
  onPreviewChange?: (values: { phone: string; message_pt: string }) => void;
}

export function WhatsappSection({ raw, onPreviewChange }: WhatsappSectionProps) {
  const defaults = parseSettings(raw, {
    enabled: false,
    phone: "",
    message_pt: "",
    position: "bottom-right" as "bottom-right" | "bottom-left",
  });

  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue,
    watch,
  } = useForm<WhatsappFormValues>({
    resolver: zodResolver(whatsappFormSchema),
    defaultValues: {
      enabled: defaults.enabled,
      phone: defaults.phone,
      message_pt: defaults.message_pt,
      position: defaults.position,
    },
  });

  const [saving, setSaving] = useState(false);
  const enabled = watch("enabled");
  const phone = watch("phone");
  const messagePt = watch("message_pt");

  useEffect(() => {
    onPreviewChange?.({ phone, message_pt: messagePt });
  }, [phone, messagePt, onPreviewChange]);

  async function onSubmit(data: WhatsappFormValues) {
    setSaving(true);
    try {
      await patchSetting("whatsapp", data);
      toast.success("WhatsApp salvo");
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
        label="Botão WhatsApp ativo"
      />
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className={labelCls}>Telefone (somente dígitos)</label>
          <input {...register("phone")} className={inputCls} placeholder="5511999999999" />
          {errors.phone && <p className={errorCls}>{errors.phone.message}</p>}
        </div>
        <div>
          <label className={labelCls}>Posição</label>
          <select {...register("position")} className={inputCls}>
            <option value="bottom-right">Inferior direito</option>
            <option value="bottom-left">Inferior esquerdo</option>
          </select>
        </div>
      </div>
      <div>
        <label className={labelCls}>Mensagem padrão PT</label>
        <input
          {...register("message_pt")}
          className={inputCls}
          placeholder="Olá, gostaria de saber mais..."
        />
        {errors.message_pt && <p className={errorCls}>{errors.message_pt.message}</p>}
      </div>
      <SaveButton saving={saving} />
    </form>
  );
}
