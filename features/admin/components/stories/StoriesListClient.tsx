"use client";
/**
 * Component: StoriesListClient — grid de home_stories com reordenação DnD e ações CRUD.
 *
 * Persiste ordem via POST /api/admin/home-stories/reorder e confirma exclusões
 * utilizando o Modal Cyber Terminal.
 *
 * Usado em: src/app/admin/(app)/stories/page.tsx.
 */
import { useCallback, useState } from "react";
import { useRouter } from "next/navigation";
import {
  closestCenter,
  DndContext,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import { arrayMove, rectSortingStrategy, SortableContext } from "@dnd-kit/sortable";
import { Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@features/admin/components/primitives/Button";
import { Modal } from "@features/admin/components/primitives/Modal";
import { StoryCard } from "@features/admin/components/stories/StoryCard";
import type { HomeStoryRow } from "@features/home/types/homeStory.types";

interface Props {
  stories: HomeStoryRow[];
}

export default function StoriesListClient({ stories: initial }: Props) {
  const router = useRouter();
  const [stories, setStories] = useState(initial);
  const [deleting, setDeleting] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<HomeStoryRow | null>(null);
  const [reordering, setReordering] = useState(false);

  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 6 } }));

  const handleDragEnd = useCallback(
    async (event: DragEndEvent) => {
      const { active, over } = event;
      if (!over || active.id === over.id) return;

      const oldIdx = stories.findIndex((s) => s.id === active.id);
      const newIdx = stories.findIndex((s) => s.id === over.id);
      const reordered = arrayMove(stories, oldIdx, newIdx);
      setStories(reordered);

      setReordering(true);
      try {
        const res = await fetch("/api/admin/home-stories/reorder", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ ids: reordered.map((s) => s.id) }),
        });
        if (!res.ok) throw new Error();
        toast.success("Ordem salva");
      } catch {
        toast.error("Erro ao salvar ordem");
        setStories(initial);
      } finally {
        setReordering(false);
      }
    },
    [stories, initial],
  );

  async function confirmDelete() {
    if (!deleteTarget) return;
    const id = deleteTarget.id;
    setDeleting(id);
    try {
      const res = await fetch(`/api/admin/home-stories/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error();
      setStories((prev) => prev.filter((s) => s.id !== id));
      setDeleteTarget(null);
      toast.success("Story removido");
      router.refresh();
    } catch {
      toast.error("Falha ao remover story");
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
        title="Deletar Story"
        description="Esta ação remove o story permanentemente."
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
          Deletar o story{" "}
          <span className="text-white font-bold">
            {deleteTarget?.title_pt || deleteTarget?.id.slice(0, 8)}
          </span>
          ?
        </p>
      </Modal>

      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 md:gap-0">
        <div>
          <h1 className="font-shrikhand text-3xl text-white tracking-wider">STORIES</h1>
          <p className="font-mono text-[12px] text-white/30 mt-1 uppercase tracking-widest">
            {stories.length} stor{stories.length !== 1 ? "ies" : "y"} — arraste para reordenar
            {reordering && " — salvando…"}
          </p>
        </div>
        <button
          type="button"
          onClick={() => router.push("/admin/stories/new")}
          className="flex items-center gap-2 bg-linear-to-r from-[var(--brand-pink)] to-brand-pink text-black font-mono text-base font-bold uppercase tracking-widest px-4 py-2 border-2 border-black hover:opacity-90 transition-opacity rounded-none"
        >
          <Plus size={17} />
          [ Novo Story ]
        </button>
      </div>

      {stories.length === 0 ? (
        <div className="border-2 border-dashed border-white/10 bg-[#050505] p-20 text-center">
          <div className="font-mono text-white/15 text-base uppercase tracking-[0.4em]">
            NENHUM STORY CADASTRADO
          </div>
        </div>
      ) : (
        <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
          <SortableContext items={stories.map((s) => s.id)} strategy={rectSortingStrategy}>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3">
              {stories.map((s) => (
                <StoryCard
                  key={s.id}
                  story={s}
                  onEdit={(id) => router.push(`/admin/stories/${id}`)}
                  onDelete={(id) => setDeleteTarget(stories.find((item) => item.id === id) ?? null)}
                  isDeleting={deleting === s.id}
                />
              ))}
            </div>
          </SortableContext>
        </DndContext>
      )}
    </div>
  );
}
