/**
 * Component: VariantsTab — listagem, adição e exclusão de variantes de cor de um produto.
 */
"use client";

import { useState } from "react";
import { clsx } from "clsx";
import { Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@features/admin/components/primitives/Button";
import { Modal } from "@features/admin/components/primitives/Modal";
import VariantCard from "@features/admin/components/products/ProductVariantCard";
import { VariantCreateForm } from "@features/admin/components/products/VariantCreateForm";
import { useDeleteVariant } from "@features/admin/hooks/product/useProductVariant";
import type { VariantWithStockInterface } from "@features/admin/types/product/productVariant.types";
import { isApiError } from "@features/admin/utils/isApiError";

export function VariantsTab({
  productId,
  initialVariants,
}: {
  productId: string;
  initialVariants: VariantWithStockInterface[];
}) {
  const [variants, setVariants] = useState<VariantWithStockInterface[]>(initialVariants);
  const [showAddForm, setShowAddForm] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const deleteMutation = useDeleteVariant();

  async function confirmDelete() {
    if (!deleteId) return;
    try {
      await deleteMutation.mutateAsync(deleteId);
      setVariants((prev) => prev.filter((v) => v.id !== deleteId));
      setDeleteId(null);
      toast.success("Variante excluída");
    } catch (err: unknown) {
      toast.error(isApiError(err) ? err.message : "Erro ao excluir variante");
      setDeleteId(null);
    }
  }

  const variantToDelete = variants.find((v) => v.id === deleteId);

  return (
    <div className="space-y-4">
      <Modal
        open={Boolean(deleteId)}
        onOpenChange={(o) => !o && setDeleteId(null)}
        title="Excluir Variante"
        description="Esta ação é permanente e não pode ser desfeita."
        size="sm"
        footer={
          <>
            <Button variant="secondary" size="sm" onClick={() => setDeleteId(null)}>Cancelar</Button>
            <Button variant="danger" size="sm" loading={deleteMutation.isPending} onClick={confirmDelete}>
              <Trash2 size={14} />Excluir
            </Button>
          </>
        }
      >
        <p className="font-mono text-[13px] text-white/60">
          Excluir a variante <span className="font-bold" style={{ color: variantToDelete?.color_hex }}>{variantToDelete?.color_name}</span>?
        </p>
      </Modal>

      {variants.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-12 border border-dashed border-white/10">
          <p className="font-mono text-[11px] uppercase tracking-widest text-white/20">{"// "}Nenhuma variante cadastrada</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {variants.map((v) => (
            <VariantCard
              key={v.id}
              variant={v}
              onDelete={setDeleteId}
              onUpdate={(id, patch) => setVariants((prev) => prev.map((x) => (x.id === id ? { ...x, ...patch } : x)))}
            />
          ))}
        </div>
      )}

      {showAddForm ? (
        <VariantCreateForm
          productId={productId}
          onCreated={(v) => {
            setVariants((prev) => [...prev, v]);
            setShowAddForm(false);
          }}
          onCancel={() => setShowAddForm(false)}
        />
      ) : (
        <button
          type="button"
          onClick={() => setShowAddForm(true)}
          className={clsx(
            "w-full flex items-center justify-center gap-2 py-3 border border-dashed border-brand-pink/20",
            "font-mono text-[11px] uppercase tracking-widest text-brand-pink/40 hover:text-brand-pink/70 hover:border-brand-pink/40 transition-all duration-150",
          )}
        >
          <Plus size={14} />Adicionar Cor
        </button>
      )}
    </div>
  );
}
