"use client";
/**
 * Component: CategoriesListClient — árvore reordenável de categorias e subcategorias no admin.
 *
 * Exibe contagem de produtos vinculados por categoria, suporta drag-and-drop e confirma
 * desativação com o Modal Cyber Terminal.
 *
 * Usado em: src/app/admin/(app)/categories/page.tsx.
 */
import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  closestCenter,
  DndContext,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import { arrayMove, SortableContext, verticalListSortingStrategy } from "@dnd-kit/sortable";
import { Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { CategoryCreateForm } from "@features/admin/components/categories/CategoryCreateForm";
import { SortableCategoryRow } from "@features/admin/components/categories/SortableCategoryRow";
import { Button } from "@features/admin/components/primitives/Button";
import { Modal } from "@features/admin/components/primitives/Modal";
import type { CategoryWithSubsAndCount } from "@features/admin/services/categoriesList.service";
import type { SubcategoryRow } from "@features/categories/types/category.types";

export default function CategoriesListClient({
  initialCategories,
}: {
  initialCategories: CategoryWithSubsAndCount[];
}) {
  const router = useRouter();
  const [categories, setCategories] = useState<CategoryWithSubsAndCount[]>(initialCategories);
  const [showCreate, setShowCreate] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<{ id: string; name: string } | null>(null);
  const [deleting, setDeleting] = useState(false);

  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 8 } }));

  async function handleCategoryDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    const oldIdx = categories.findIndex((c) => c.id === active.id);
    const newIdx = categories.findIndex((c) => c.id === over.id);
    const reordered = arrayMove(categories, oldIdx, newIdx);
    setCategories(reordered);
    const res = await fetch("/api/admin/categories/reorder", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ids: reordered.map((c) => c.id) }),
    });
    if (!res.ok) toast.error("Erro ao reordenar categorias");
    else toast.success("Ordem salva");
  }

  async function handleToggleActive(id: string, current: boolean) {
    const res = await fetch(`/api/admin/categories/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ active: !current }),
    });
    if (res.ok) {
      setCategories((prev) => prev.map((c) => (c.id === id ? { ...c, active: !current } : c)));
      router.refresh();
    } else {
      toast.error("Erro ao atualizar categoria");
    }
  }

  async function confirmDelete() {
    if (!deleteTarget) return;
    setDeleting(true);
    const res = await fetch(`/api/admin/categories/${deleteTarget.id}`, { method: "DELETE" });
    setDeleting(false);
    if (res.ok) {
      setCategories((prev) =>
        prev.map((c) => (c.id === deleteTarget.id ? { ...c, active: false } : c)),
      );
      setDeleteTarget(null);
      toast.success("Categoria desativada");
      router.refresh();
    } else {
      toast.error("Erro ao desativar categoria");
      setDeleteTarget(null);
    }
  }

  function handleSubsChanged(categoryId: string, subs: SubcategoryRow[]) {
    setCategories((prev) =>
      prev.map((c) => (c.id === categoryId ? { ...c, subcategories: subs } : c)),
    );
  }

  return (
    <div className="max-w-4xl mx-auto">
      <Modal
        open={Boolean(deleteTarget)}
        onOpenChange={(o) => !o && setDeleteTarget(null)}
        title="Desativar Categoria"
        description="A categoria será ocultada da loja. Pode ser reativada no edit."
        size="sm"
        footer={
          <>
            <Button variant="secondary" size="sm" onClick={() => setDeleteTarget(null)}>
              Cancelar
            </Button>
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

      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="font-poppins font-black text-2xl text-white tracking-wide">Categorias</h1>
          <p className="font-mono text-[11px] uppercase tracking-[0.3em] text-white/25 mt-0.5">
            {`// ${categories.length} categori${categories.length === 1 ? "a" : "as"} · arraste para reordenar`}
          </p>
        </div>
        <Button variant="primary" size="sm" onClick={() => setShowCreate((p) => !p)}>
          <Plus size={14} /> Nova Categoria
        </Button>
      </div>

      {showCreate && (
        <div className="mb-4">
          <CategoryCreateForm onCancel={() => setShowCreate(false)} />
        </div>
      )}

      {categories.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-16 border border-dashed border-white/8">
          <p className="font-mono text-[11px] uppercase tracking-widest text-white/20">
            {"// Nenhuma categoria — crie a primeira"}
          </p>
        </div>
      ) : (
        <div className="border border-white/8 bg-[#0a0a0a]">
          <div className="flex items-center gap-3 px-3 py-2 border-b border-white/8 bg-[#050505]">
            <span className="font-mono text-[10px] uppercase tracking-[0.3em] text-white/20 ml-11">
              {"// Nome"}
            </span>
            <span className="flex-1" />
            <span className="font-mono text-[10px] uppercase tracking-[0.3em] text-white/20 pr-14">
              {"// Produtos · Tipo · Ativo"}
            </span>
          </div>

          <DndContext
            sensors={sensors}
            collisionDetection={closestCenter}
            onDragEnd={handleCategoryDragEnd}
          >
            <SortableContext
              items={categories.map((c) => c.id)}
              strategy={verticalListSortingStrategy}
            >
              {categories.map((cat) => (
                <SortableCategoryRow
                  key={cat.id}
                  category={cat}
                  onDelete={(id, name) => setDeleteTarget({ id, name })}
                  onToggleActive={handleToggleActive}
                  onSubsChanged={handleSubsChanged}
                />
              ))}
            </SortableContext>
          </DndContext>
        </div>
      )}
    </div>
  );
}
