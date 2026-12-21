/**
 * Component: StoryCard — card 9:16 ordenável via drag-and-drop para listagem de stories.
 */
"use client";

import Image from "next/image";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { GripVertical, ImageIcon, Package, Pencil, Trash2, VideoIcon } from "lucide-react";
import type { HomeStoryRow } from "@features/home/types/homeStory.types";

interface StoryCardProps {
  story: HomeStoryRow;
  onEdit: (id: string) => void;
  onDelete: (id: string) => void;
  isDeleting: boolean;
}

export function StoryCard({ story, onEdit, onDelete, isDeleting }: StoryCardProps) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: story.id,
  });

  const isVideo = story.media_type === "video";
  const isProduct = story.kind === "product";
  const kindLabel = isProduct ? "PRODUCT" : isVideo ? "VIDEO" : "IMAGE";

  return (
    <div
      ref={setNodeRef}
      style={{
        transform: CSS.Transform.toString(transform),
        transition,
        opacity: isDragging ? 0.4 : 1,
      }}
      className={`relative border ${story.active ? "border-brand-pink/30" : "border-white/8"} bg-[#050505] hover:bg-[#050505] shadow-[inset_0_0_15px_rgba(255,0,182,0.05)] transition-colors group rounded-none`}
    >
      <div className="aspect-9/16 relative overflow-hidden bg-[#050505]">
        {story.media_url && !isVideo ? (
          <Image src={story.media_url} alt={story.title_pt ?? "story"} fill sizes="180px" unoptimized className="object-cover" />
        ) : story.media_url && isVideo ? (
          <div className="w-full h-full flex items-center justify-center bg-[#111]">
            <VideoIcon size={22} className="text-white/20" />
          </div>
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            {isProduct ? <Package size={22} className="text-white/20" /> : <ImageIcon size={22} className="text-white/20" />}
          </div>
        )}

        {story.avatar_label && (
          <div className="absolute top-2 left-2 font-mono text-[11px] font-bold uppercase bg-brand-pink text-black px-1.5 py-0.5 leading-none">
            {story.avatar_label}
          </div>
        )}

        <div
          className={`absolute top-2 right-2 w-2 h-2 rounded-none ${story.active ? "bg-brand-pink shadow-[inset_0_0_10px_var(--brand-pink)]" : "bg-white/15"}`}
        />

        {story.title_pt && (
          <div className="absolute bottom-0 left-0 right-0 bg-linear-to-t from-black/80 to-transparent px-2 py-3">
            <p className="font-poppins text-[12px] font-semibold text-white leading-tight line-clamp-2">
              {story.title_pt}
            </p>
          </div>
        )}

        <div className="absolute inset-0 flex items-center justify-center gap-1.5 bg-black/75 opacity-0 group-hover:opacity-100 transition-opacity">
          <button
            type="button"
            {...listeners}
            {...attributes}
            className="p-2 bg-[#0a0a0a] border border-white/20 text-white/50 hover:text-white cursor-grab active:cursor-grabbing"
            title="Arrastar para reordenar"
          >
            <GripVertical size={16} />
          </button>
          <button
            type="button"
            onClick={() => onEdit(story.id)}
            className="p-2 bg-[#0a0a0a] border border-white/20 text-white/50 hover:text-brand-pink"
            title="Editar"
          >
            <Pencil size={16} />
          </button>
          <button
            type="button"
            onClick={() => onDelete(story.id)}
            disabled={isDeleting}
            className="p-2 bg-[#0a0a0a] border border-white/20 text-white/50 hover:text-brand-pink disabled:opacity-25"
            title="Deletar"
          >
            <Trash2 size={16} />
          </button>
        </div>
      </div>

      <div className="px-2 py-1.5 border-t border-white/5">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 md:gap-0">
          <span className="font-mono text-[11px] uppercase tracking-wider px-1.5 py-0.5 border border-brand-pink/40 text-brand-pink">
            {kindLabel}
          </span>
          <span className="font-mono text-[11px] text-white/20">#{story.display_order}</span>
        </div>
      </div>
    </div>
  );
}
