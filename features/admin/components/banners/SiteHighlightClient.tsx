"use client";
/**
 * Component: SiteHighlightClient — gerenciamento de imagens claro/escuro e posição do highlight.
 *
 * Confirma remoção via Modal Cyber Terminal e envia uploads direto ao backend administrativo.
 *
 * Usado em: src/app/admin/(app)/banners/page.tsx.
 */
import { useEffect, useState } from "react";
import { ArrowLeftRight, Plus, Save, Trash2, X } from "lucide-react";
import { toast } from "sonner";
import { SiteHighlightEditView } from "@features/admin/components/banners/SiteHighlightEditView";
import { SiteHighlightPreview } from "@features/admin/components/banners/SiteHighlightPreview";
import { Button } from "@features/admin/components/primitives/Button";
import { Modal } from "@features/admin/components/primitives/Modal";
import {
  useDeleteSiteHighlight,
  useSiteHighlight,
  useUpdateSiteHighlight,
  useUploadSiteHighlightImage,
} from "@features/admin/hooks/banner/useSiteHighlight";
import { isApiError } from "@features/admin/utils/isApiError";

export default function SiteHighlightClient({ sectionTitles }: { sectionTitles: string[] }) {
  const [isEditing, setIsEditing] = useState(false);
  const { data: highlight, isLoading } = useSiteHighlight();
  const updateMutation = useUpdateSiteHighlight();
  const deleteMutation = useDeleteSiteHighlight();
  const uploadMutation = useUploadSiteHighlightImage();

  const [previewLight, setPreviewLight] = useState<string | null>(null);
  const [previewDark, setPreviewDark] = useState<string | null>(null);
  const [progressLight, setProgressLight] = useState<number | null>(null);
  const [progressDark, setProgressDark] = useState<number | null>(null);
  const [selectedPosition, setSelectedPosition] = useState(0);
  const [isWarningModalOpen, setIsWarningModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [previewTheme, setPreviewTheme] = useState<"light" | "dark">("light");

  useEffect(() => {
    if (!isEditing && highlight) {
      setPreviewLight(highlight.image_url_light || null);
      setPreviewDark(highlight.image_url_dark || null);
      setSelectedPosition(highlight.position ?? 0);
    } else if (!isEditing && !highlight) {
      setPreviewLight(null);
      setPreviewDark(null);
      setSelectedPosition(0);
    }
  }, [isEditing, highlight]);

  async function handleUpload(files: FileList, type: "light" | "dark") {
    const file = files[0];
    if (!file) return;
    const setProgress = type === "light" ? setProgressLight : setProgressDark;
    const setPreview = type === "light" ? setPreviewLight : setPreviewDark;
    setProgress(0);
    try {
      const res = await uploadMutation.mutateAsync({ file, onProgress: (p) => setProgress(p) });
      setPreview(res.url);
    } catch (err: unknown) {
      toast.error(isApiError(err) ? err.message : "Falha no upload");
    } finally {
      setProgress(null);
    }
  }

  async function handleSave() {
    if (!previewLight && !previewDark) {
      toast.error("Ao menos uma imagem deve ser enviada");
      return;
    }
    try {
      await updateMutation.mutateAsync({
        image_url_light: previewLight || "",
        image_url_dark: previewDark || "",
        position: selectedPosition,
      });
      toast.success("Highlight atualizado");
      setIsEditing(false);
    } catch (err: unknown) {
      toast.error(isApiError(err) ? err.message : "Falha ao salvar highlight");
    }
  }

  async function confirmDelete() {
    try {
      await deleteMutation.mutateAsync();
      setIsDeleteModalOpen(false);
      toast.success("Highlight removido");
    } catch (err: unknown) {
      toast.error(isApiError(err) ? err.message : "Falha ao remover highlight");
    }
  }

  async function handlePositionChange(newPosition: number) {
    if (!highlight) return;
    setSelectedPosition(newPosition);
    try {
      await updateMutation.mutateAsync({
        image_url_light: highlight.image_url_light,
        image_url_dark: highlight.image_url_dark,
        position: newPosition,
      });
      toast.success("Posição atualizada");
    } catch (err: unknown) {
      toast.error(isApiError(err) ? err.message : "Falha ao atualizar posição");
    }
  }

  const hasHighlight = Boolean(highlight?.image_url_light || highlight?.image_url_dark);

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 md:gap-0">
        <h1 className="font-shrikhand text-3xl tracking-wider text-white">SITE HIGHLIGHT</h1>
        {!isEditing ? (
          <button
            type="button"
            onClick={() => setIsWarningModalOpen(true)}
            className="flex items-center gap-2 border border-brand-pink bg-linear-to-r from-[var(--brand-pink)] to-brand-pink px-4 py-2 font-mono text-base font-bold tracking-widest text-black uppercase transition-opacity hover:opacity-90 rounded-none"
          >
            {hasHighlight ? (
              <>
                <ArrowLeftRight size={17} />[ Trocar Highlight ]
              </>
            ) : (
              <>
                <Plus size={17} />[ Adicionar Highlight ]
              </>
            )}
          </button>
        ) : (
          <div className="flex gap-3">
            <button
              type="button"
              onClick={() => setIsEditing(false)}
              className="flex items-center gap-2 border border-white/20 px-4 py-2 font-mono text-base tracking-widest text-white/50 uppercase transition-all hover:text-white"
            >
              <X size={17} />
              Cancelar
            </button>
            <button
              type="button"
              onClick={handleSave}
              disabled={updateMutation.isPending}
              className="flex items-center gap-2 border border-brand-pink bg-linear-to-r from-[var(--brand-pink)] to-brand-pink px-4 py-2 font-mono text-base font-bold tracking-widest text-black uppercase transition-opacity hover:opacity-90 disabled:opacity-50 rounded-none"
            >
              <Save size={17} />[ {updateMutation.isPending ? "Salvando..." : "Salvar"} ]
            </button>
          </div>
        )}
      </div>

      {isLoading ? (
        <div className="border-2 border-dashed border-white/10 bg-[#050505] p-20 text-center animate-pulse">
          <div className="font-mono text-base tracking-[0.4em] text-white/15 uppercase">
            CARREGANDO...
          </div>
        </div>
      ) : isEditing ? (
        <SiteHighlightEditView
          selectedPosition={selectedPosition}
          sectionTitles={sectionTitles}
          previewLight={previewLight}
          previewDark={previewDark}
          progressLight={progressLight}
          progressDark={progressDark}
          onPositionChange={setSelectedPosition}
          onClearTheme={(t) => (t === "light" ? setPreviewLight(null) : setPreviewDark(null))}
          onUpload={handleUpload}
        />
      ) : !highlight || !hasHighlight ? (
        <div className="border-2 border-dashed border-white/10 bg-[#050505] p-20 text-center">
          <div className="font-mono text-base tracking-[0.4em] text-white/15 uppercase">
            NENHUM HIGHLIGHT ATIVO
          </div>
        </div>
      ) : (
        <SiteHighlightPreview
          highlight={highlight}
          sectionTitles={sectionTitles}
          selectedPosition={selectedPosition}
          previewTheme={previewTheme}
          isPending={updateMutation.isPending || deleteMutation.isPending}
          onToggleTheme={() => setPreviewTheme((p) => (p === "light" ? "dark" : "light"))}
          onPositionChange={handlePositionChange}
          onDelete={() => setIsDeleteModalOpen(true)}
        />
      )}

      <Modal
        open={isDeleteModalOpen}
        onOpenChange={setIsDeleteModalOpen}
        title="Remover Highlight"
        description="Esta ação remove o highlight da vitrine permanentemente."
        size="sm"
        footer={
          <>
            <Button variant="secondary" size="sm" onClick={() => setIsDeleteModalOpen(false)}>
              Cancelar
            </Button>
            <Button
              variant="danger"
              size="sm"
              loading={deleteMutation.isPending}
              onClick={confirmDelete}
            >
              <Trash2 size={14} />
              Remover
            </Button>
          </>
        }
      >
        <p className="font-mono text-[13px] text-white/60">
          Confirmar remoção permanente do highlight do site?
        </p>
      </Modal>

      <Modal
        open={isWarningModalOpen}
        onOpenChange={setIsWarningModalOpen}
        title="Atenção às Dimensões"
        size="md"
      >
        <div className="space-y-6">
          <p className="font-poppins text-base text-white/70">
            Para garantir a melhor qualidade visual na vitrine da loja, recomendamos fortemente que
            as imagens de Highlight tenham exatamente as dimensões de:
          </p>
          <div className="bg-[#111] border border-white/10 p-4 text-center">
            <span className="font-shrikhand text-2xl text-brand-pink tracking-wider">
              1920 x 520
            </span>
            <span className="block font-mono text-[12px] text-white/40 uppercase mt-2">
              Pixels (Largura x Altura)
            </span>
          </div>
          <div className="flex justify-end gap-3 border-t border-white/10 pt-4">
            <Button variant="secondary" onClick={() => setIsWarningModalOpen(false)}>
              Cancelar
            </Button>
            <Button
              variant="primary"
              onClick={() => {
                setIsWarningModalOpen(false);
                setPreviewLight(highlight?.image_url_light || null);
                setPreviewDark(highlight?.image_url_dark || null);
                setIsEditing(true);
              }}
            >
              Estou ciente, continuar
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
