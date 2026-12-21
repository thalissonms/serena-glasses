/**
 * Component: SubcategoriesSection — CRUD inline e ordenação DnD das subcategorias na página de edição.
 */
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { closestCenter, DndContext, PointerSensor, useSensor, useSensors, type DragEndEvent } from "@dnd-kit/core";
import { arrayMove, SortableContext, verticalListSortingStrategy } from "@dnd-kit/sortable";
import { clsx } from "clsx";
import { Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { SortableSubRow } from "@features/admin/components/categories/SortableSubRow";
import { SubcategoryCreateForm } from "@features/admin/components/categories/SubcategoryCreateForm";
import { Button } from "@features/admin/components/primitives/Button";
import { Modal } from "@features/admin/components/primitives/Modal";
import type { SubcategoryRow } from "@features/categories/types/category.types";

export function SubcategoriesSection({
  categoryId,
  initialSubs,
}: {
  categoryId: string;
  initialSubs: SubcategoryRow[];
}) {
  const router = useRouter();
  const [subs, setSubs] = useState<SubcategoryRow[]>(initialSubs);
  const [showAddForm, setShowAddForm] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<{ id: string; name: string } | null>(null);
  const [deleting, setDeleting] = useState(false);
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 8 } }));

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    const oldIdx = subs.findIndex((s) => s.id === active.id);
    const newIdx = subs.findIndex((s) => s.id === over.id);
    const reordered = arrayMove(subs, oldIdx, newIdx);
    setSubs(reordered);
    fetch("/api/admin/subcategories/reorder", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ids: reordered.map((s) => s.id) }),
    }).then((r) => {
      if (!r.ok) toast.error("Erro ao reordenar subcategorias");
      else toast.success("Ordem salva");
    });
  }

  async function handleToggleActive(id: string, current: boolean) {
    const res = await fetch(`/api/admin/subcategories/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ active: !current }),
    });
    if (res.ok) {
      setSubs((prev) => prev.map((s) => (s.id === id ? { ...s, active: !current } : s)));
      router.refresh();
    } else {
      toast.error("Erro ao atualizar subcategoria");
    }
  }

  async function confirmDelete() {
    if (!deleteTarget) return;
    setDeleting(true);
    const res = await fetch(`/api/admin/subcategories/${deleteTarget.id}`, { method: "DELETE" });
    setDeleting(false);
    if (res.ok) {
      setSubs((prev) => prev.map((s) => (s.id === deleteTarget.id ? { ...s, active: false } : s)));
      setDeleteTarget(null);
      toast.success("Subcategoria desativada");
      router.refresh();
    } else {
      toast.error("Erro ao desativar subcategoria");
      setDeleteTarget(null);
    }
  }

  return (
    <div className="space-y-3">
      <Modal
        open={Boolean(deleteTarget)}
        onOpenChange={(o) => !o && setDeleteTarget(null)}
        title="Desativar Subcategoria"
        size="sm"
        footer={
          <>
            <Button variant="secondary" size="sm" onClick={() => setDeleteTarget(null)}>Cancelar</Button>
            <Button variant="danger" size="sm" loading={deleting} onClick={confirmDelete}>
              <Trash2 size={14} /> Desativar
            </Button>
          </>
        }
      >
        <p className="font-mono text-[13px] text-white/60">
          Desativar <span className="text-white font-bold">{deleteTarget?.name}</span>?
        </p>
      </Modal>

      {subs.length > 0 ? (
        <div className="border border-white/8 bg-[#0a0a0a]">
          <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
            <SortableContext items={subs.map((s) => s.id)} strategy={verticalListSortingStrategy}>
              {subs.map((sub) => (
                <SortableSubRow
                  key={sub.id}
                  sub={sub}
                  onToggleActive={handleToggleActive}
                  onDelete={(id, name) => setDeleteTarget({ id, name })}
                />
              ))}
            </SortableContext>
          </DndContext>
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center py-8 border border-dashed border-white/8">
          <p className="font-mono text-[11px] uppercase tracking-widest text-white/20">{"// Nenhuma subcategoria ainda"}</p>
        </div>
      )}

      {showAddForm ? (
        <SubcategoryCreateForm
          categoryId={categoryId}
          nextOrder={subs.length}
          onCreated={(sub) => {
            setSubs((prev) => [...prev, sub]);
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
            "font-mono text-[11px] uppercase tracking-widest text-brand-pink/40 hover:text-brand-pink/70 hover:border-brand-pink/40",
          )}
        >
          <Plus size={14} /> Adicionar Subcategoria
        </button>
      )}
    </div>
  );
}
