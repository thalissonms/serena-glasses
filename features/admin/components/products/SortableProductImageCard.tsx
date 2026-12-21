/**
 * Component: SortableProductImageCard — card de imagem de produto ordenável com edição de alt.
 */
"use client";

import Image from "next/image";
import { type CSSProperties, useState } from "react";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { clsx } from "clsx";
import { GripVertical, X } from "lucide-react";
import { toast } from "sonner";
import { usePatchImageAlt } from "@features/admin/hooks/product/useProductImage";
import type { ProductImageInterface } from "@features/admin/types/product/productImage.types";
import { isApiError } from "@features/admin/utils/isApiError";

export function SortableProductImageCard({
  image,
  productId,
  onDelete,
  onAltChange,
}: {
  image: ProductImageInterface;
  productId: string;
  onDelete: (id: string) => void;
  onAltChange: (id: string, alt: string) => void;
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: image.id,
  });
  const [altValue, setAltValue] = useState(image.alt ?? "");
  const patchAltMutation = usePatchImageAlt(productId);

  async function saveAlt() {
    if (altValue === (image.alt ?? "")) return;
    try {
      await patchAltMutation.mutateAsync({ imageId: image.id, alt: altValue || null });
      onAltChange(image.id, altValue);
    } catch (err: unknown) {
      if (isApiError(err)) toast.error(err.message);
    }
  }

  const style: CSSProperties = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
    zIndex: isDragging ? 10 : undefined,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={clsx(
        "group relative border border-white/8 bg-[#0a0a0a] overflow-hidden",
        isDragging && "shadow-[0_0_20px_rgba(255,0,182,0.4)]",
      )}
    >
      <div className="relative aspect-square overflow-hidden">
        <Image src={image.url} alt={image.alt ?? ""} fill sizes="200px" unoptimized className="object-cover" />
        <div
          {...attributes}
          {...listeners}
          className="absolute inset-0 flex items-start justify-end p-1.5 opacity-0 group-hover:opacity-100 transition-opacity cursor-grab active:cursor-grabbing"
        >
          <div className="bg-black/60 p-1"><GripVertical size={15} className="text-white/60" /></div>
        </div>
        <button
          type="button"
          onClick={() => onDelete(image.id)}
          className="absolute bottom-1.5 right-1.5 bg-black/70 p-1 text-red-400 opacity-0 group-hover:opacity-100 transition-opacity hover:text-red-300"
        >
          <X size={13} />
        </button>
        <div className="absolute top-1.5 left-1.5 bg-black/60 px-1.5 py-0.5">
          <span className="font-mono text-[10px] text-white/40">{"// "}#{image.position + 1}</span>
        </div>
      </div>
      <div className="p-2">
        <input
          type="text"
          value={altValue}
          onChange={(e) => setAltValue(e.target.value)}
          onBlur={saveAlt}
          placeholder="Texto alt..."
          disabled={patchAltMutation.isPending}
          className={clsx(
            "w-full bg-transparent border-b border-white/8 pb-0.5 font-mono text-[11px] text-white/50 placeholder:text-white/20 outline-none focus:border-brand-pink/40 transition-colors disabled:opacity-50",
          )}
        />
      </div>
    </div>
  );
}
