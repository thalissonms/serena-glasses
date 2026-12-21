/**
 * Component: HomeSectionsListClient — listagem ordenável e CRUD das seções da home.
 */
"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import {
  closestCenter,
  DndContext,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import { arrayMove, SortableContext, verticalListSortingStrategy } from "@dnd-kit/sortable";
import { HomeSectionForm } from "@features/admin/components/homeSections/HomeSectionForm";
import { HomeSectionsHeader } from "@features/admin/components/homeSections/HomeSectionsHeader";
import { SortableSectionRow } from "@features/admin/components/homeSections/SortableSectionRow";
import { useHomeSections } from "@features/admin/hooks/homeSection/useHomeSections";
import {
  useDeleteHomeSection,
  useReorderHomeSections,
  useToggleHomeSectionActive,
} from "@features/admin/hooks/homeSection/useHomeSectionMutations";
import type { HomeSection } from "@features/admin/types/homeSection/homeSection.types";
import type { CategoryWithSubs } from "@features/categories/types/category.types";

interface Props {
  initialSections: HomeSection[];
  categories: CategoryWithSubs[];
}

export default function HomeSectionsListClient({ initialSections, categories }: Props) {
  const { data: serverSections = initialSections } = useHomeSections();
  const [sections, setSections] = useState<HomeSection[]>(serverSections);
  const [showCreate, setShowCreate] = useState(false);
  const [editTarget, setEditTarget] = useState<HomeSection | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<HomeSection | null>(null);

  const reorderMutation = useReorderHomeSections();
  const deleteMutation = useDeleteHomeSection();
  const toggleActiveMutation = useToggleHomeSectionActive();

  useEffect(() => {
    setSections(serverSections);
  }, [serverSections]);

  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 8 } }));
  const activeCount = sections.filter((s) => s.active).length;

  async function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    if (!over || active.id === over.id) return;

    const oldIdx = sections.findIndex((c) => c.id === active.id);
    const newIdx = sections.findIndex((c) => c.id === over.id);
    const reordered = arrayMove(sections, oldIdx, newIdx);
    setSections(reordered);

    try {
      await reorderMutation.mutateAsync(reordered.map((s, index) => ({ id: s.id, display_order: index })));
      toast.success("Ordem salva");
    } catch {
      toast.error("Erro ao reordenar seções");
      setSections(serverSections);
    }
  }

  async function confirmDelete() {
    if (!deleteTarget) return;
    try {
      await deleteMutation.mutateAsync(deleteTarget.id);
      toast.success("Seção excluída");
    } catch {
      toast.error("Erro ao excluir seção");
    } finally {
      setDeleteTarget(null);
    }
  }

  return (
    <div className="mx-auto max-w-4xl">
      <HomeSectionsHeader
        activeCount={activeCount}
        totalCount={sections.length}
        deleteTarget={deleteTarget}
        isDeleting={deleteMutation.isPending}
        onCloseDelete={() => setDeleteTarget(null)}
        onConfirmDelete={confirmDelete}
        onToggleCreate={() => {
          setEditTarget(null);
          setShowCreate((p) => !p);
        }}
      />

      {(showCreate || editTarget) && (
        <div className="mb-6 relative">
          <div className="absolute -left-1 -top-1 h-2 w-2 border-l border-t border-brand-pink" />
          <div className="absolute -right-1 -top-1 h-2 w-2 border-r border-t border-brand-pink" />
          <div className="absolute -left-1 -bottom-1 h-2 w-2 border-l border-b border-brand-pink" />
          <div className="absolute -right-1 -bottom-1 h-2 w-2 border-r border-b border-brand-pink" />

          <HomeSectionForm
            key={editTarget?.id ?? "create"}
            categories={categories}
            initialData={editTarget || undefined}
            onCancel={() => {
              setShowCreate(false);
              setEditTarget(null);
            }}
          />
        </div>
      )}

      {sections.length === 0 ? (
        <div className="flex flex-col items-center justify-center border border-dashed border-white/10 bg-[#050505] py-20">
          <p className="font-mono text-[12px] tracking-[0.2em] text-white/30 uppercase">[ MEMÓRIA VAZIA ]</p>
          <p className="mt-2 font-mono text-[11px] text-white/20 uppercase">NENHUMA SEÇÃO CONFIGURADA</p>
        </div>
      ) : (
        <div className="border border-white/10 bg-[#050505] shadow-[inset_0_0_15px_rgba(255,0,182,0.05)] rounded-none">
          <div className="flex items-center gap-3 border-b border-white/10 bg-[#000000] px-4 py-2">
            <span className="font-mono text-[10px] tracking-[0.3em] text-brand-pink/40 uppercase">{"//"} POS</span>
            <span className="ml-5 font-mono text-[10px] tracking-[0.3em] text-white/40 uppercase">DADOS DA SEÇÃO</span>
            <span className="flex-1" />
            <span className="font-mono text-[10px] tracking-[0.3em] text-white/40 uppercase">STATUS</span>
            <span className="w-[100px]" />
          </div>

          <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
            <SortableContext items={sections.map((s) => s.id)} strategy={verticalListSortingStrategy}>
              {sections.map((section) => (
                <SortableSectionRow
                  key={section.id}
                  section={section}
                  onEdit={setEditTarget}
                  onDelete={setDeleteTarget}
                  onToggleActive={async (id, current) => {
                    try {
                      await toggleActiveMutation.mutateAsync({ id, active: !current });
                      setSections((prev) => prev.map((s) => (s.id === id ? { ...s, active: !current } : s)));
                    } catch {
                      toast.error("Erro ao atualizar status");
                    }
                  }}
                />
              ))}
            </SortableContext>
          </DndContext>
        </div>
      )}
    </div>
  );
}
