/**
 * Component: ProductCreateSecondaryTabs — abas de textos/SEO e aviso de mídia na criação de produto.
 */
"use client";

import Image from "next/image";
import { clsx } from "clsx";
import type { FieldErrors, UseFormRegister } from "react-hook-form";
import { Input } from "@features/admin/components/primitives/Input";
import Textarea from "@features/admin/components/primitives/inputs/Textarea";
import type { ProductCreateFormData } from "@features/admin/types/product/productCreateFormData.types";

interface Props {
  activeTab: "details" | "texts" | "media";
  register: UseFormRegister<ProductCreateFormData>;
  errors: FieldErrors<ProductCreateFormData>;
}

export function ProductCreateSecondaryTabs({ activeTab, register, errors }: Props) {
  return (
    <>
      <div className={clsx(activeTab !== "texts" && "hidden")}>
        <div className="flex flex-col gap-5">
          <Textarea
            label="Descrição Curta"
            rows={3}
            placeholder="Uma frase que resume o produto..."
            {...register("short_description")}
            error={errors.short_description?.message}
          />
          <Textarea
            label="Descrição Completa"
            rows={7}
            placeholder="Descreva o produto em detalhes..."
            {...register("description")}
            error={errors.description?.message}
          />

          <div className="flex items-center gap-3">
            <div className="h-px flex-1 bg-white/5" />
            <span className="font-mono text-[10px] uppercase tracking-[0.3em] text-white/20">{"// "}SEO</span>
            <div className="h-px flex-1 bg-white/5" />
          </div>

          <Input
            label="Título SEO"
            placeholder="Título para motores de busca (máx. 200)"
            {...register("seo_title")}
            error={errors.seo_title?.message}
          />

          <div className="flex flex-col gap-1.5">
            <label className="font-mono text-[11px] uppercase tracking-[0.2em] text-white/40">{"// "}Meta Descrição SEO</label>
            <textarea
              {...register("seo_description")}
              rows={3}
              placeholder="Descrição para resultados de busca (máx. 500)..."
              className={clsx(
                "w-full bg-[#0a0a0a] border-2 border-brand-pink/20 px-3 py-2.5",
                "font-mono text-[14px] text-white placeholder:text-white/20",
                "focus:border-brand-pink focus:shadow-[0_0_8px_rgba(255,0,182,0.2)] focus:outline-none transition-all duration-150 resize-y",
                errors.seo_description && "border-red-500/60",
              )}
            />
            {errors.seo_description && (
              <p className="font-mono text-[11px] uppercase tracking-wider text-red-400">
                {"// "}{errors.seo_description.message}
              </p>
            )}
          </div>
        </div>
      </div>

      <div className={clsx(activeTab !== "media" && "hidden")}>
        <div className="flex flex-col items-center justify-center py-16 gap-4">
          <Image src="/loaders/sparkles-loader.gif" width={48} height={48} alt="" unoptimized />
          <p className="font-mono text-[12px] uppercase tracking-[0.35em] text-white/25">{"// "}Disponível na edição do produto</p>
          <p className="font-mono text-[11px] text-white/15 text-center max-w-xs leading-relaxed">
            {"// "}Após criar o produto, acesse a página de edição para fazer upload de imagens e vídeos.
          </p>
        </div>
      </div>
    </>
  );
}
