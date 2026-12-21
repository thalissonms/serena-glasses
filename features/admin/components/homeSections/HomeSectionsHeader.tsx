/**
 * Component: HomeSectionsHeader — cabeçalho e modal de confirmação de exclusão das seções da home.
 */
"use client";

import { Plus, Trash2 } from "lucide-react";
import { Button } from "@features/admin/components/primitives/Button";
import { Modal } from "@features/admin/components/primitives/Modal";
import type { HomeSection } from "@features/admin/types/homeSection/homeSection.types";

interface Props {
  activeCount: number;
  totalCount: number;
  deleteTarget: HomeSection | null;
  isDeleting: boolean;
  onCloseDelete: () => void;
  onConfirmDelete: () => void;
  onToggleCreate: () => void;
}

export function HomeSectionsHeader({
  activeCount,
  totalCount,
  deleteTarget,
  isDeleting,
  onCloseDelete,
  onConfirmDelete,
  onToggleCreate,
}: Props) {
  return (
    <>
      <Modal
        open={Boolean(deleteTarget)}
        onOpenChange={(o) => !o && onCloseDelete()}
        title="Excluir Seção"
        size="sm"
        footer={
          <>
            <Button variant="secondary" size="sm" onClick={onCloseDelete}>
              Cancelar
            </Button>
            <Button variant="danger" size="sm" loading={isDeleting} onClick={onConfirmDelete}>
              <Trash2 size={14} />
              Excluir
            </Button>
          </>
        }
      >
        <p className="font-mono text-[13px] text-white/60">
          Excluir <span className="font-bold text-white">{deleteTarget?.title_pt}</span>?
        </p>
      </Modal>

      <div className="mb-8 flex items-end justify-between border-b border-white/10 pb-4">
        <div>
          <h1 className="font-shrikhand text-2xl tracking-wide text-white">SEÇÕES DA HOME</h1>
          <div className="mt-1 flex items-center gap-3">
            <span className="font-mono text-[12px] tracking-[0.2em] text-brand-pink/60 uppercase">
              STATUS: {activeCount} ATIVAS · {totalCount} TOTAL
            </span>
            <div className="h-px w-12 bg-linear-to-r from-brand-pink/50 to-transparent" />
          </div>
        </div>
        <button
          type="button"
          onClick={onToggleCreate}
          className="group relative flex items-center gap-2 overflow-hidden border border-brand-pink/30 bg-brand-pink/5 px-4 py-2 font-mono text-[12px] uppercase tracking-widest text-brand-pink transition-all hover:bg-brand-pink/10"
        >
          <div className="absolute left-0 top-0 h-full w-[2px] bg-brand-pink" />
          <Plus size={15} className="transition-transform group-hover:rotate-90" />
          [ NOVA SEÇÃO ]
        </button>
      </div>
    </>
  );
}
