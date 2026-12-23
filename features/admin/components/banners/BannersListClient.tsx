"use client";
/**
 * Component: BannersListClient — listagem de site_banners com toggle rápido e exclusão confirmada.
 *
 * Alterna o campo active via PATCH /api/admin/site-banners/[id] e confirma exclusões
 * utilizando o Modal Cyber Terminal.
 *
 * Usado em: src/app/admin/(app)/banners/page.tsx.
 */
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Clock, ExternalLink, Pencil, Plus, Trash2, X as XIcon } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@features/admin/components/primitives/Button";
import { Modal } from "@features/admin/components/primitives/Modal";
import { PUBLISH_STATUS_CONFIG } from "@features/admin/consts/publishStatus.const";
import {
  useDeleteSiteBanner,
  useUpdateSiteBanner,
} from "@features/admin/hooks/banner/useSiteBanner";
import { fmtDate } from "@features/admin/utils/formatDate";
import { getPublishStatus } from "@features/admin/utils/getPublishStatus";
import { isApiError } from "@features/admin/utils/isApiError";
import type { SiteBannerRow } from "@features/home/types/siteBanner.types";

interface Props {
  banners: SiteBannerRow[];
}

export default function BannersListClient({ banners: initial }: Props) {
  const router = useRouter();
  const [banners, setBanners] = useState(initial);
  const [deleting, setDeleting] = useState<string | null>(null);
  const [togglingIds, setTogglingIds] = useState<Set<string>>(new Set());
  const [deleteTarget, setDeleteTarget] = useState<SiteBannerRow | null>(null);

  const deleteMutation = useDeleteSiteBanner();
  const updateMutation = useUpdateSiteBanner();

  async function handleToggleActive(banner: SiteBannerRow) {
    if (togglingIds.has(banner.id)) return;
    const nextActive = !banner.active;
    setTogglingIds((prev) => new Set(prev).add(banner.id));
    try {
      await updateMutation.mutateAsync({
        id: banner.id,
        payload: { active: nextActive },
      });
      setBanners((prev) =>
        prev.map((item) => (item.id === banner.id ? { ...item, active: nextActive } : item)),
      );
      toast.success(nextActive ? "Banner ativado" : "Banner desativado");
      router.refresh();
    } catch (err: unknown) {
      toast.error(isApiError(err) ? err.message : "Falha ao atualizar banner");
    } finally {
      setTogglingIds((prev) => {
        const next = new Set(prev);
        next.delete(banner.id);
        return next;
      });
    }
  }

  async function confirmDelete() {
    if (!deleteTarget) return;
    const id = deleteTarget.id;
    setDeleting(id);
    try {
      await deleteMutation.mutateAsync(id);
      setBanners((prev) => prev.filter((b) => b.id !== id));
      setDeleteTarget(null);
      toast.success("Banner removido");
      router.refresh();
    } catch (err: unknown) {
      toast.error(isApiError(err) ? err.message : "Falha ao remover banner");
    } finally {
      setDeleting(null);
    }
  }

  return (
    <div className="space-y-6">
      <Modal
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => {
          if (!open) setDeleteTarget(null);
        }}
        title="Deletar Banner"
        description="Esta ação remove o banner permanentemente."
        size="sm"
        footer={
          <>
            <Button variant="secondary" size="sm" onClick={() => setDeleteTarget(null)}>
              Cancelar
            </Button>
            <Button
              variant="danger"
              size="sm"
              loading={Boolean(deleteTarget && deleting === deleteTarget.id)}
              onClick={confirmDelete}
            >
              <Trash2 size={14} />
              Deletar
            </Button>
          </>
        }
      >
        <p className="font-mono text-[13px] text-white/60">
          Deletar o banner{" "}
          <span className="text-white font-bold">&ldquo;{deleteTarget?.message_pt}&rdquo;</span>?
        </p>
      </Modal>

      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 md:gap-0">
        <div>
          <h1 className="font-shrikhand text-3xl tracking-wider text-white">BANNERS</h1>
          <p className="mt-1 font-mono text-[12px] tracking-widest text-white/30 uppercase">
            {banners.length} banner{banners.length !== 1 ? "s" : ""} cadastrado
            {banners.length !== 1 ? "s" : ""}
          </p>
        </div>
        <button
          type="button"
          onClick={() => router.push("/admin/banners/new")}
          className="flex items-center gap-2 border-2 border-black bg-linear-to-r from-[var(--brand-pink)] to-brand-pink px-4 py-2 font-mono text-base font-bold tracking-widest text-black uppercase transition-colors hover:bg-brand-pink-light rounded-none"
        >
          <Plus size={17} />
          [ Novo Banner ]
        </button>
      </div>

      {banners.length === 0 ? (
        <div className="border-2 border-dashed border-white/10 bg-[#050505] p-20 text-center">
          <div className="font-mono text-base tracking-[0.4em] text-white/15 uppercase">
            NENHUM BANNER CADASTRADO
          </div>
        </div>
      ) : (
        <div className="space-y-3">
          {banners.map((b) => {
            const status = getPublishStatus(b);
            const sc = PUBLISH_STATUS_CONFIG[status];
            const isToggling = togglingIds.has(b.id);

            return (
              <div
                key={b.id}
                className="border border-brand-pink/30 bg-[#050505] shadow-[inset_0_0_15px_rgba(255,0,182,0.05)] transition-colors duration-150 hover:bg-[#050505] rounded-none"
              >
                <div
                  className="flex h-11 items-center gap-3 overflow-hidden px-4"
                  style={{ backgroundColor: b.bg_color }}
                >
                  <span
                    className="font-poppins flex-1 truncate text-base font-semibold"
                    style={{ color: b.text_color }}
                  >
                    {b.message_pt}
                  </span>
                  {b.link_url && (
                    <span
                      className="flex shrink-0 items-center gap-1 font-mono text-[12px] opacity-50"
                      style={{ color: b.text_color }}
                    >
                      <ExternalLink size={13} />
                      {b.link_url.replace(/^https?:\/\//, "").slice(0, 32)}
                    </span>
                  )}
                </div>

                <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 md:gap-0 px-4 py-2.5">
                  <div className="flex flex-wrap items-center gap-3">
                    <span
                      className={`inline-flex items-center gap-1.5 font-mono text-[12px] uppercase tracking-widest px-2 py-0.5 border ${sc.cls}`}
                    >
                      <span className={`w-1.5 h-1.5 rounded-none ${sc.dot}`} />
                      {`// ${sc.label}`}
                    </span>

                    {b.dismissible && (
                      <span className="inline-flex items-center gap-1 border border-white/10 px-2 py-0.5 font-mono text-[12px] tracking-widest text-white/25 uppercase">
                        <XIcon size={12} />
                        Fechável
                      </span>
                    )}

                    {(b.starts_at || b.ends_at) && (
                      <span className="inline-flex items-center gap-1 font-mono text-[12px] text-white/25">
                        <Clock size={12} />
                        {b.starts_at && fmtDate(b.starts_at)}
                        {b.starts_at && b.ends_at && " → "}
                        {b.ends_at && fmtDate(b.ends_at)}
                      </span>
                    )}

                    <span className="font-mono text-[12px] text-white/15">
                      {`// ordem #${b.display_order}`}
                    </span>
                  </div>

                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => handleToggleActive(b)}
                      disabled={isToggling}
                      aria-pressed={b.active}
                      title={b.active ? "Desativar banner" : "Ativar banner"}
                      className="inline-flex items-center gap-2 cursor-pointer disabled:opacity-40"
                    >
                      <span
                        className={`relative w-10 h-5 border transition-all ${
                          b.active
                            ? "bg-brand-pink/15 border-brand-pink/40"
                            : "bg-white/4 border-white/10"
                        }`}
                      >
                        <span
                          className={`absolute top-0.5 w-4 h-4 transition-all ${
                            b.active ? "left-5 bg-brand-pink" : "left-0.5 bg-white/20"
                          }`}
                        />
                      </span>
                      <span
                        className={`font-mono text-[10px] uppercase tracking-widest ${
                          b.active ? "text-emerald-400/80" : "text-white/30"
                        }`}
                      >
                        {b.active ? "Ativo" : "Inativo"}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => router.push(`/admin/banners/${b.id}`)}
                      className="p-1.5 text-white/25 transition-colors hover:text-brand-pink"
                      title="Editar"
                    >
                      <Pencil size={16} />
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(b)}
                      disabled={deleting === b.id}
                      className="p-1.5 text-white/25 transition-colors hover:text-brand-pink disabled:opacity-20"
                      title="Deletar"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
