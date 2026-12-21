/**
 * Component: StoriesListClient — grid de home_stories com reordenação DnD e ações CRUD.
 */
"use client";

import { useRouter } from "next/navigation";
import { useCallback, useState } from "react";
import { toast } from "sonner";
import {
  closestCenter,
  DndContext,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import { arrayMove, rectSortingStrategy, SortableContext } from "@dnd-kit/sortable";
import { Plus } from "lucide-react";
import { StoryCard } from "@features/admin/components/stories/StoryCard";
import type { HomeStoryRow } from "@features/home/types/homeStory.types";

interface Props {
  stories: HomeStoryRow[];
}

export default function StoriesListClient({ stories: initial }: Props) {
  const router = useRouter();
  const [stories, setStories] = useState(initial);
  const [deleting, setDeleting] = useState<string | null>(null);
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

  async function handleDelete(id: string) {
    if (!confirm("Deletar este story permanentemente?")) return;
    setDeleting(id);
    try {
      const res = await fetch(`/api/admin/home-stories/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error();
      setStories((prev) => prev.filter((s) => s.id !== id));
      toast.success("Story removido");
    } catch {
      toast.error("Falha ao remover story");
    } finally {
      setDeleting(null);
    }
  }

  return (
    <div className="space-y-6">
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
                  onDelete={handleDelete}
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
