/**
 * Component: SortableSubRow — linha arrastável compartilhada para subcategorias no painel admin.
 */
"use client";

import { CSS } from "@dnd-kit/utilities";
import { useSortable } from "@dnd-kit/sortable";
import { clsx } from "clsx";
import { GripVertical, ToggleLeft, ToggleRight, Trash2 } from "lucide-react";
import type { SubcategoryRow } from "@features/categories/types/category.types";

interface Props {
  sub: SubcategoryRow;
  indented?: boolean;
  onToggleActive: (id: string, current: boolean) => void;
  onDelete: (id: string, name: string) => void;
}

export function SortableSubRow({ sub, indented = false, onToggleActive, onDelete }: Props) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: sub.id,
  });

  return (
    <div
      ref={setNodeRef}
      style={{
        transform: CSS.Transform.toString(transform),
        transition,
        opacity: isDragging ? 0.4 : 1,
      }}
      className={clsx(
        "flex items-center gap-3 border-b border-white/4 group transition-colors",
        indented ? "pl-12 pr-3 py-2.5 bg-[#050505] hover:bg-[#0a0a0a]" : "px-3 py-3 bg-[#111] hover:bg-[#161616]",
        isDragging && "shadow-[0_0_12px_rgba(255,0,182,0.1)]",
        !sub.active && "opacity-60",
      )}
    >
      <button
        type="button"
        {...attributes}
        {...listeners}
        className="text-white/15 hover:text-white/30 cursor-grab active:cursor-grabbing shrink-0"
      >
        <GripVertical size={indented ? 14 : 15} />
      </button>

      {indented ? (
        <>
          <span className="w-px h-3 bg-white/8 shrink-0" />
          <span className="flex-1 font-poppins text-[14px] text-white/45 truncate">{sub.name_pt}</span>
        </>
      ) : (
        <>
          <div className="flex-1 min-w-0">
            <p className="font-poppins text-[15px] text-white/70 truncate">{sub.name_pt}</p>
            {(sub.name_en || sub.name_es) && (
              <p className="font-mono text-[10px] text-white/22 mt-0.5 truncate">
                {`// ${[sub.name_en, sub.name_es].filter(Boolean).join(" · ")}`}
              </p>
            )}
          </div>
          <span className="font-mono text-[10px] text-white/18 shrink-0">{`// ${sub.slug}`}</span>
        </>
      )}

      <button
        type="button"
        onClick={() => onToggleActive(sub.id, sub.active)}
        aria-label={sub.active ? "Desativar subcategoria" : "Ativar subcategoria"}
        className={clsx(
          "flex items-center transition-colors shrink-0",
          sub.active ? "text-brand-pink/60 hover:text-brand-pink" : "text-white/18 hover:text-white/40",
        )}
      >
        {sub.active ? <ToggleRight size={17} /> : <ToggleLeft size={17} />}
      </button>

      {sub.active && (
        <button
          type="button"
          onClick={() => onDelete(sub.id, sub.name_pt)}
          aria-label="Desativar subcategoria"
          className="text-red-500/20 hover:text-red-400 transition-colors opacity-0 group-hover:opacity-100 shrink-0"
        >
          <Trash2 size={14} />
        </button>
      )}
    </div>
  );
}
