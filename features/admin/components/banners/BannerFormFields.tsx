/**
 * Component: BannerFormFields — seções de mensagens i18n, cores e agendamento do formulário de banner.
 */
"use client";

import { Controller, type Control, type FieldErrors, type UseFormRegister } from "react-hook-form";
import { ExternalLink } from "lucide-react";
import {
  bannerErrorCls,
  type BannerFormData,
  bannerInputCls,
  bannerLabelCls,
  bannerPanelCls,
  bannerPanelTitleCls,
} from "@features/admin/schemas/bannerFormClient.schema";

interface Props {
  register: UseFormRegister<BannerFormData>;
  control: Control<BannerFormData>;
  errors: FieldErrors<BannerFormData>;
}

export function BannerFormFields({ register, control, errors }: Props) {
  return (
    <>
      <div className={bannerPanelCls}>
        <div className={bannerPanelTitleCls}>Mensagens i18n</div>
        <div>
          <label className={bannerLabelCls}>Mensagem PT *</label>
          <input {...register("message_pt")} className={bannerInputCls} placeholder="Frete grátis acima de R$299" />
          {errors.message_pt && <p className={bannerErrorCls}>{errors.message_pt.message}</p>}
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div>
            <label className={bannerLabelCls}>Mensagem EN</label>
            <input {...register("message_en")} className={bannerInputCls} placeholder="Free shipping above R$299" />
          </div>
          <div>
            <label className={bannerLabelCls}>Mensagem ES</label>
            <input {...register("message_es")} className={bannerInputCls} placeholder="Envío gratis desde R$299" />
          </div>
        </div>
        <div>
          <label className={bannerLabelCls}>
            <ExternalLink size={12} className="mr-1 inline" />
            URL do link (opcional)
          </label>
          <input {...register("link_url")} className={bannerInputCls} placeholder="https://serenaglasses.com.br/colecao" />
          {errors.link_url && <p className={bannerErrorCls}>{errors.link_url.message}</p>}
        </div>
      </div>

      <div className={bannerPanelCls}>
        <div className={bannerPanelTitleCls}>Cores</div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {(["bg_color", "text_color"] as const).map((fieldName) => (
            <div key={fieldName}>
              <label className={bannerLabelCls}>{fieldName === "bg_color" ? "Cor de Fundo" : "Cor do Texto"}</label>
              <Controller
                control={control}
                name={fieldName}
                render={({ field }) => (
                  <div className="flex items-center gap-2">
                    <input
                      type="color"
                      value={field.value}
                      onChange={(e) => field.onChange(e.target.value)}
                      className="h-[38px] w-10 shrink-0 cursor-pointer border-2 border-white/10 bg-transparent p-0.5"
                    />
                    <input
                      type="text"
                      value={field.value}
                      onChange={(e) => field.onChange(e.target.value)}
                      className={bannerInputCls}
                      placeholder={fieldName === "bg_color" ? "#FF00B6" : "#FFFFFF"}
                    />
                  </div>
                )}
              />
              {errors[fieldName] && <p className={bannerErrorCls}>{errors[fieldName]?.message}</p>}
            </div>
          ))}
        </div>
      </div>

      <div className={bannerPanelCls}>
        <div className={bannerPanelTitleCls}>Agendamento e Configuração</div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className={bannerLabelCls}>Início (opcional)</label>
            <input {...register("starts_at")} type="datetime-local" className={bannerInputCls} />
          </div>
          <div>
            <label className={bannerLabelCls}>Fim (opcional)</label>
            <input {...register("ends_at")} type="datetime-local" className={bannerInputCls} />
          </div>
        </div>
        <div className="w-40">
          <label className={bannerLabelCls}>Ordem de exibição</label>
          <input {...register("display_order", { valueAsNumber: true })} type="number" min={0} className={bannerInputCls} />
        </div>
        <div className="flex items-center gap-6 pt-1">
          <label className="flex cursor-pointer items-center gap-2.5 select-none">
            <input {...register("active")} type="checkbox" className="h-4 w-4 accent-[var(--brand-pink)]" />
            <span className="font-mono text-base tracking-wider text-white/50 uppercase">Ativo</span>
          </label>
          <label className="flex cursor-pointer items-center gap-2.5 select-none">
            <input {...register("dismissible")} type="checkbox" className="h-4 w-4 accent-[var(--brand-pink)]" />
            <span className="font-mono text-base tracking-wider text-white/50 uppercase">Fechável pelo usuário</span>
          </label>
        </div>
      </div>
    </>
  );
}
