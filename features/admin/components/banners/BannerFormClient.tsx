/**
 * Component: BannerFormClient — criação e edição de banners promocionais no topo do site.
 */
"use client";

import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { ChevronLeft, Megaphone, Save } from "lucide-react";
import { BannerFormFields } from "@features/admin/components/banners/BannerFormFields";
import { useCreateSiteBanner, useUpdateSiteBanner } from "@features/admin/hooks/banner/useSiteBanner";
import {
  type BannerFormData,
  bannerFormSchema,
} from "@features/admin/schemas/bannerFormClient.schema";
import { toDatetimeLocal, toISO } from "@features/admin/utils/datetimeInputs";
import { isApiError } from "@features/admin/utils/isApiError";
import type { SiteBannerRow } from "@features/home/types/siteBanner.types";

interface Props {
  banner?: SiteBannerRow;
}

export default function BannerFormClient({ banner }: Props) {
  const router = useRouter();
  const isEdit = Boolean(banner);
  const createMutation = useCreateSiteBanner();
  const updateMutation = useUpdateSiteBanner();
  const saving = createMutation.isPending || updateMutation.isPending;

  const {
    register,
    handleSubmit,
    watch,
    control,
    formState: { errors },
  } = useForm<BannerFormData>({
    resolver: zodResolver(bannerFormSchema),
    defaultValues: {
      message_pt: banner?.message_pt ?? "",
      message_en: banner?.message_en ?? "",
      message_es: banner?.message_es ?? "",
      link_url: banner?.link_url ?? "",
      bg_color: banner?.bg_color ?? "#FF00B6",
      text_color: banner?.text_color ?? "#FFFFFF",
      starts_at: toDatetimeLocal(banner?.starts_at),
      ends_at: toDatetimeLocal(banner?.ends_at),
      active: banner?.active ?? true,
      dismissible: banner?.dismissible ?? true,
      display_order: banner?.display_order ?? 0,
    },
  });

  const bgColor = watch("bg_color");
  const textColor = watch("text_color");
  const msgPt = watch("message_pt");

  async function onSubmit(data: BannerFormData) {
    try {
      const payload = {
        message_pt: data.message_pt,
        message_en: data.message_en || undefined,
        message_es: data.message_es || undefined,
        link_url: data.link_url || undefined,
        bg_color: data.bg_color,
        text_color: data.text_color,
        starts_at: toISO(data.starts_at),
        ends_at: toISO(data.ends_at),
        active: data.active,
        dismissible: data.dismissible,
        display_order: data.display_order,
      };
      if (banner) {
        await updateMutation.mutateAsync({ id: banner.id, payload });
      } else {
        await createMutation.mutateAsync(payload);
      }
      toast.success(isEdit ? "Banner atualizado" : "Banner criado");
      router.push("/admin/banners");
      router.refresh();
    } catch (e: unknown) {
      toast.error(isApiError(e) ? e.message : e instanceof Error ? e.message : "Falha ao salvar");
    }
  }

  return (
    <div className="max-w-2xl space-y-6">
      <div className="flex items-center gap-4">
        <button type="button" onClick={() => router.back()} className="text-white/25 transition-colors hover:text-white">
          <ChevronLeft size={20} />
        </button>
        <div>
          <h1 className="font-shrikhand flex items-center gap-3 text-3xl tracking-wider text-white">
            <Megaphone size={24} className="text-brand-pink" />
            {isEdit ? "Editar Banner" : "Novo Banner"}
          </h1>
          {banner && (
            <p className="mt-1 font-mono text-[12px] tracking-widest text-white/25 uppercase">
              ID: {banner.id.slice(0, 8)}…
            </p>
          )}
        </div>
      </div>

      <div className="overflow-hidden border border-brand-pink/30 shadow-[inset_0_0_15px_rgba(255,0,182,0.05)] rounded-none">
        <div className="border-b border-brand-pink/30 bg-[#050505] px-3 py-1.5 font-mono text-[11px] tracking-widest text-white/20 uppercase">
          Preview
        </div>
        <div className="flex h-10 items-center justify-center px-6" style={{ backgroundColor: bgColor || "#FF00B6" }}>
          <span className="font-poppins truncate text-base font-semibold" style={{ color: textColor || "#FFFFFF" }}>
            {msgPt || "Texto do banner aparece aqui…"}
          </span>
        </div>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <BannerFormFields register={register} control={control} errors={errors} />
        <div className="flex items-center gap-3 pt-2">
          <button
            type="submit"
            disabled={saving}
            className="flex items-center gap-2 border-2 border-black bg-linear-to-r from-[var(--brand-pink)] to-brand-pink px-5 py-2.5 font-mono text-base font-bold tracking-widest text-black uppercase transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50 rounded-none"
          >
            <Save size={16} />[ {saving ? "Salvando…" : "Salvar Banner"} ]
          </button>
          <button
            type="button"
            onClick={() => router.back()}
            className="border border-white/10 px-4 py-2.5 font-mono text-base tracking-widest text-white/30 uppercase transition-colors hover:border-white/20 hover:text-white/60"
          >
            Cancelar
          </button>
        </div>
      </form>
    </div>
  );
}
