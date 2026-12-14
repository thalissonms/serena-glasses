/**
 * Component: StoryFormFields — blocos reutilizáveis do formulário de stories (agendamento, upload e textos i18n).
 */
"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import type { FieldErrors, UseFormRegisterReturn } from "react-hook-form";
import { toast } from "sonner";
import { Loader2, Save, Upload, VideoIcon, X } from "lucide-react";
import {
  type StoryCommonFieldName,
  storyErrorCls,
  storyInputCls,
  storyLabelCls,
  storyPanelCls,
  storyPanelTitleCls,
  type StoryTextFieldName,
} from "@features/admin/schemas/storyFormClient.schema";

export function StoryCommonFields({
  registerField,
  registerNumberField,
  errors,
}: {
  registerField: (name: StoryCommonFieldName) => UseFormRegisterReturn<string>;
  registerNumberField: (name: "display_order") => UseFormRegisterReturn<string>;
  errors: FieldErrors<Record<StoryCommonFieldName, unknown>>;
}) {
  return (
    <div className={storyPanelCls}>
      <div className={storyPanelTitleCls}>Agendamento</div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className={storyLabelCls}>Início (opcional)</label>
          <input {...registerField("starts_at")} type="datetime-local" className={storyInputCls} />
        </div>
        <div>
          <label className={storyLabelCls}>Fim (opcional)</label>
          <input {...registerField("ends_at")} type="datetime-local" className={storyInputCls} />
          {errors.ends_at && <p className={storyErrorCls}>{String(errors.ends_at.message ?? "")}</p>}
        </div>
      </div>
      <div className="w-36">
        <label className={storyLabelCls}>Ordem</label>
        <input
          {...registerNumberField("display_order")}
          type="number"
          min={0}
          className={storyInputCls}
        />
        {errors.display_order && (
          <p className={storyErrorCls}>{String(errors.display_order.message ?? "")}</p>
        )}
      </div>
      <label className="flex cursor-pointer items-center gap-2.5 select-none">
        <input
          {...registerField("active")}
          type="checkbox"
          className="h-4 w-4 accent-[var(--brand-pink)]"
        />
        <span className="font-mono text-base tracking-wider text-white/50 uppercase">Ativo</span>
      </label>
    </div>
  );
}

export function StoryUploadWidget({
  value,
  onChange,
  mediaType,
}: {
  value: string;
  onChange: (url: string) => void;
  mediaType: "image" | "video";
}) {
  const [uploading, setUploading] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  async function handleFile(file: File) {
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("kind", mediaType);
      const res = await fetch("/api/admin/home-stories/upload", { method: "POST", body: fd });
      if (!res.ok) throw new Error("Upload falhou");
      const data = (await res.json()) as { url: string };
      onChange(data.url);
      toast.success("Upload concluído");
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Falha no upload");
    } finally {
      setUploading(false);
    }
  }

  return (
    <div className="space-y-2">
      {value ? (
        <div className="relative max-w-[120px] border-2 border-brand-pink/30 bg-[#050505] p-2">
          {mediaType === "image" ? (
            <Image src={value} alt="preview" width={120} height={213} unoptimized className="aspect-9/16 w-full object-cover" />
          ) : (
            <div className="flex aspect-9/16 w-full items-center justify-center bg-[#111]">
              <VideoIcon size={20} className="text-white/30" />
            </div>
          )}
          <button
            type="button"
            onClick={() => onChange("")}
            className="absolute top-1 right-1 flex h-5 w-5 items-center justify-center bg-black/70 text-white/50 transition-colors hover:text-brand-pink"
          >
            <X size={14} />
          </button>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => fileRef.current?.click()}
          disabled={uploading}
          className="flex h-28 w-full flex-col items-center justify-center gap-2 border-2 border-dashed border-brand-pink/25 bg-[#050505] transition-colors hover:border-brand-pink/50 disabled:opacity-50"
        >
          {uploading ? <Loader2 size={20} className="animate-spin text-brand-pink" /> : <Upload size={20} className="text-brand-pink/50" />}
          <span className="font-mono text-[12px] tracking-widest text-white/25 uppercase">
            {uploading ? "Enviando…" : `Clique para enviar ${mediaType === "image" ? "imagem" : "vídeo"}`}
          </span>
        </button>
      )}
      <input
        ref={fileRef}
        type="file"
        accept={mediaType === "image" ? "image/jpeg,image/png,image/webp,image/gif" : "video/mp4,video/webm,video/quicktime"}
        className="hidden"
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) handleFile(f);
        }}
      />
    </div>
  );
}

export function StoryTextFieldsPanel({
  registerField,
  errors,
}: {
  registerField: (name: StoryTextFieldName) => UseFormRegisterReturn<string>;
  errors: FieldErrors<Record<StoryTextFieldName, unknown>>;
}) {
  return (
    <div className={storyPanelCls}>
      <div className={storyPanelTitleCls}>Textos e CTA</div>
      <div>
        <label className={storyLabelCls}>Avatar Label (máx 4 chars)</label>
        <input {...registerField("avatar_label")} className={`${storyInputCls} w-32 uppercase`} placeholder="NEW" maxLength={4} />
        {errors.avatar_label && <p className={storyErrorCls}>{String(errors.avatar_label.message ?? "")}</p>}
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        <div><label className={storyLabelCls}>Título PT</label><input {...registerField("title_pt")} className={storyInputCls} placeholder="Novidades" /></div>
        <div><label className={storyLabelCls}>Título EN</label><input {...registerField("title_en")} className={storyInputCls} placeholder="New Arrivals" /></div>
        <div><label className={storyLabelCls}>Título ES</label><input {...registerField("title_es")} className={storyInputCls} placeholder="Novedades" /></div>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        <div><label className={storyLabelCls}>Subtítulo PT</label><input {...registerField("subtitle_pt")} className={storyInputCls} placeholder="Descubra a coleção" /></div>
        <div><label className={storyLabelCls}>Subtítulo EN</label><input {...registerField("subtitle_en")} className={storyInputCls} /></div>
        <div><label className={storyLabelCls}>Subtítulo ES</label><input {...registerField("subtitle_es")} className={storyInputCls} /></div>
      </div>
      <div>
        <label className={storyLabelCls}>CTA URL (opcional)</label>
        <input {...registerField("cta_url")} className={storyInputCls} placeholder="https://serenaglasses.com.br/..." />
        {errors.cta_url && <p className={storyErrorCls}>{String(errors.cta_url.message ?? "")}</p>}
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        <div><label className={storyLabelCls}>Label CTA PT</label><input {...registerField("cta_label_pt")} className={storyInputCls} placeholder="Ver coleção" /></div>
        <div><label className={storyLabelCls}>Label CTA EN</label><input {...registerField("cta_label_en")} className={storyInputCls} /></div>
        <div><label className={storyLabelCls}>Label CTA ES</label><input {...registerField("cta_label_es")} className={storyInputCls} /></div>
      </div>
    </div>
  );
}

export function StorySaveRow({ saving }: { saving: boolean }) {
  const router = useRouter();
  return (
    <div className="flex items-center gap-3 pt-2">
      <button
        type="submit"
        disabled={saving}
        className="flex items-center gap-2 border border-brand-pink bg-linear-to-r from-[var(--brand-pink)] to-brand-pink px-5 py-2.5 font-mono text-base font-bold tracking-widest text-black uppercase transition-colors hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50 rounded-none"
      >
        <Save size={16} />
        [ {saving ? "Salvando…" : "Salvar Story"} ]
      </button>
      <button
        type="button"
        onClick={() => router.back()}
        className="border border-white/10 px-4 py-2.5 font-mono text-base tracking-widest text-white/30 uppercase transition-colors hover:border-white/20 hover:text-white/60"
      >
        Cancelar
      </button>
    </div>
  );
}
