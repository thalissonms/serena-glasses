"use client";
/**
 * Component: SortableCategoryRow — linha arrastável de categoria com contagem e subcategorias.
 *
 * Exibe quantidade de produtos vinculados, subcategorias expansíveis e ações de ativar,
 * editar e desativar.
 *
 * Usado em: CategoriesListClient.
 */
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  closestCenter,
  DndContext,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import {
  arrayMove,
  SortableContext,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { clsx } from "clsx";
import {
  ChevronDown,
  ChevronRight,
  Edit2,
  GripVertical,
  ToggleLeft,
  ToggleRight,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";
import { SortableSubRow } from "@features/admin/components/categories/SortableSubRow";
import { Button } from "@features/admin/components/primitives/Button";
import { Modal } from "@features/admin/components/primitives/Modal";
import type { CategoryWithSubsAndCount } from "@features/admin/services/categoriesList.service";
import type { SubcategoryRow } from "@features/categories/types/category.types";
import { DynamicLucideIcon } from "@shared/components/DynamicLucideIcon";

interface Props {
  category: CategoryWithSubsAndCount;
  onDelete: (id: string, name: string) => void;
  onToggleActive: (id: string, current: boolean) => void;
  onSubsChanged: (categoryId: string, subs: SubcategoryRow[]) => void;
}

export function SortableCategoryRow({ category, onDelete, onToggleActive, onSubsChanged }: Props) {
  const router = useRouter();
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: category.id,
  });
  const [expanded, setExpanded] = useState(false);
  const [subs, setSubs] = useState<SubcategoryRow[]>(category.subcategories);
  const [deleteSubTarget, setDeleteSubTarget] = useState<{ id: string; name: string } | null>(null);
  const [deletingSub, setDeletingSub] = useState(false);

  const subSensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } }),
  );

  function handleSubDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    const oldIdx = subs.findIndex((s) => s.id === active.id);
    const newIdx = subs.findIndex((s) => s.id === over.id);
    const reordered = arrayMove(subs, oldIdx, newIdx);
    setSubs(reordered);
    onSubsChanged(category.id, reordered);
    fetch("/api/admin/subcategories/reorder", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ids: reordered.map((s) => s.id) }),
    }).then((r) => {
      if (!r.ok) toast.error("Erro ao reordenar subcategorias");
    });
  }

  async function handleSubToggleActive(subId: string, current: boolean) {
    const res = await fetch(`/api/admin/subcategories/${subId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ active: !current }),
    });
    if (res.ok) {
      const next = subs.map((s) => (s.id === subId ? { ...s, active: !current } : s));
      setSubs(next);
      onSubsChanged(category.id, next);
      router.refresh();
    } else {
      toast.error("Erro ao atualizar subcategoria");
    }
  }

  async function confirmSubDelete() {
    if (!deleteSubTarget) return;
    setDeletingSub(true);
    const res = await fetch(`/api/admin/subcategories/${deleteSubTarget.id}`, { method: "DELETE" });
    setDeletingSub(false);
    if (res.ok) {
      const next = subs.map((s) => (s.id === deleteSubTarget.id ? { ...s, active: false } : s));
      setSubs(next);
      onSubsChanged(category.id, next);
      setDeleteSubTarget(null);
      toast.success("Subcategoria desativada");
      router.refresh();
    } else {
      toast.error("Erro ao desativar subcategoria");
      setDeleteSubTarget(null);
    }
  }

  return (
    <div
      ref={setNodeRef}
      style={{
        transform: CSS.Transform.toString(transform),
        transition,
        opacity: isDragging ? 0.4 : 1,
      }}
      className={clsx("border-b border-white/5", !category.active && "opacity-65")}
    >
      <Modal
        open={Boolean(deleteSubTarget)}
        onOpenChange={(o) => !o && setDeleteSubTarget(null)}
        title="Desativar Subcategoria"
        size="sm"
        footer={
          <>
            <Button variant="secondary" size="sm" onClick={() => setDeleteSubTarget(null)}>
              Cancelar
            </Button>
            <Button variant="danger" size="sm" loading={deletingSub} onClick={confirmSubDelete}>
              <Trash2 size={14} /> Desativar
            </Button>
          </>
        }
      >
        <p className="font-mono text-[13px] text-white/60">
          Desativar <span className="text-white font-bold">{deleteSubTarget?.name}</span>?
        </p>
      </Modal>

      <div className="flex items-center gap-3 px-3 py-3 hover:bg-white/[0.02] transition-colors group">
        <button
          type="button"
          {...attributes}
          {...listeners}
          className="text-white/15 hover:text-white/35 cursor-grab shrink-0"
        >
          <GripVertical size={17} />
        </button>
        <button
          type="button"
          onClick={() => setExpanded((p) => !p)}
          className="text-white/25 hover:text-white/55 shrink-0"
        >
          {expanded ? <ChevronDown size={15} /> : <ChevronRight size={15} />}
        </button>
        <div className="shrink-0 w-5 h-5 flex items-center justify-center text-brand-pink/55">
          <DynamicLucideIcon name={category.icon_name} size={19} />
        </div>
        <span className="flex-1 font-poppins font-semibold text-[15px] text-white truncate">
          {category.name_pt}
        </span>
        {subs.length > 0 && (
          <span className="font-mono text-[10px] text-white/20 shrink-0">
            {`// ${subs.length} sub${subs.length > 1 ? "s" : ""}`}
          </span>
        )}
        <span
          title="Produtos vinculados"
          className={clsx(
            "font-mono text-[10px] uppercase tracking-widest px-1.5 py-0.5 border shrink-0",
            category.product_count > 0
              ? "border-brand-pink/30 bg-brand-pink/5 text-brand-pink/80"
              : "border-white/10 bg-[#050505] text-white/30",
          )}
        >
          {`${category.product_count} ${category.product_count === 1 ? "prod" : "prods"}`}
        </span>
        <span
          className={clsx(
            "font-mono text-[9px] uppercase tracking-widest px-1.5 py-0.5 border shrink-0",
            category.kind === "flag"
              ? "border-brand-pink/25 text-brand-pink/50"
              : "border-white/10 text-white/22",
          )}
        >
          {category.kind}
        </span>
        <button
          type="button"
          onClick={() => onToggleActive(category.id, category.active)}
          className={clsx(
            "flex items-center shrink-0",
            category.active
              ? "text-brand-pink/60 hover:text-brand-pink"
              : "text-white/18 hover:text-white/40",
          )}
        >
          {category.active ? <ToggleRight size={18} /> : <ToggleLeft size={18} />}
        </button>
        <Link
          href={`/admin/categories/${category.id}`}
          className="text-white/18 hover:text-brand-pink/60 opacity-0 group-hover:opacity-100 shrink-0"
        >
          <Edit2 size={15} />
        </Link>
        {category.active && (
          <button
            type="button"
            onClick={() => onDelete(category.id, category.name_pt)}
            className="text-red-500/18 hover:text-red-400 opacity-0 group-hover:opacity-100 shrink-0"
          >
            <Trash2 size={15} />
          </button>
        )}
      </div>

      {expanded &&
        (subs.length > 0 ? (
          <DndContext
            sensors={subSensors}
            collisionDetection={closestCenter}
            onDragEnd={handleSubDragEnd}
          >
            <SortableContext items={subs.map((s) => s.id)} strategy={verticalListSortingStrategy}>
              {subs.map((sub) => (
                <SortableSubRow
                  key={sub.id}
                  sub={sub}
                  indented
                  onDelete={(id, name) => setDeleteSubTarget({ id, name })}
                  onToggleActive={handleSubToggleActive}
                />
              ))}
            </SortableContext>
          </DndContext>
        ) : (
          <div className="pl-12 pr-3 py-3 border-b border-white/4 bg-[#050505]">
            <p className="font-mono text-[10px] uppercase tracking-widest text-white/15">
              {"// Sem subcategorias — adicione no edit"}
            </p>
          </div>
        ))}
    </div>
  );
}
