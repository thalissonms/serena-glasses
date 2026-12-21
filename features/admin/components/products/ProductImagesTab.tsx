/**
 * Component: ImagesTab — upload, reordenação DnD, edição de alt e exclusão de imagens do produto.
 */
"use client";

import { useState } from "react";
import {
  closestCenter,
  DndContext,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import { arrayMove, rectSortingStrategy, SortableContext } from "@dnd-kit/sortable";
import { Trash2, Upload } from "lucide-react";
import { toast } from "sonner";
import { AdminUploadBox } from "@features/admin/components/primitives/AdminUploadBox";
import { Button } from "@features/admin/components/primitives/Button";
import { Modal } from "@features/admin/components/primitives/Modal";
import { SortableProductImageCard } from "@features/admin/components/products/SortableProductImageCard";
import {
  useDeleteImage,
  useReorderImages,
  useUploadImage,
} from "@features/admin/hooks/product/useProductImage";
import type { ProductImageInterface } from "@features/admin/types/product/productImage.types";
import { isApiError } from "@features/admin/utils/isApiError";

export function ImagesTab({
  productId,
  initialImages,
}: {
  productId: string;
  initialImages: ProductImageInterface[];
}) {
  const [images, setImages] = useState<ProductImageInterface[]>(initialImages);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const uploadMutation = useUploadImage(productId);
  const deleteMutation = useDeleteImage(productId);
  const reorderMutation = useReorderImages(productId);
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 8 } }));

  async function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    const oldIndex = images.findIndex((i) => i.id === active.id);
    const newIndex = images.findIndex((i) => i.id === over.id);
    const reordered = arrayMove(images, oldIndex, newIndex).map((img, idx) => ({ ...img, position: idx }));
    setImages(reordered);
    try {
      await reorderMutation.mutateAsync(reordered);
      toast.success("Ordem atualizada");
    } catch (err: unknown) {
      if (isApiError(err)) toast.error(err.message);
    }
  }

  async function handleUpload(files: FileList) {
    if (!files || files.length === 0) return;
    for (const file of Array.from(files)) {
      try {
        const created = await uploadMutation.mutateAsync(file);
        setImages((prev) => [...prev, created]);
      } catch (err: unknown) {
        if (isApiError(err)) toast.error(err.message);
      }
    }
  }

  async function confirmDelete() {
    if (!deleteId) return;
    try {
      await deleteMutation.mutateAsync(deleteId);
      setImages((prev) => prev.filter((i) => i.id !== deleteId).map((img, idx) => ({ ...img, position: idx })));
      setDeleteId(null);
      toast.success("Imagem excluída");
    } catch (err: unknown) {
      toast.error(isApiError(err) ? err.message : "Erro ao excluir imagem");
      setDeleteId(null);
    }
  }

  return (
    <div className="space-y-4">
      <Modal
        open={Boolean(deleteId)}
        onOpenChange={(o) => !o && setDeleteId(null)}
        title="Excluir Imagem"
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
        <p className="font-mono text-[13px] text-white/60">A imagem será removida permanentemente do storage.</p>
      </Modal>

      <AdminUploadBox
        onFilesSelect={handleUpload}
        accept="image/jpeg,image/png,image/webp"
        multiple
        isUploading={uploadMutation.isPending}
        title="Clique para selecionar imagens"
        subtitle="JPEG · PNG · WebP — máx. 5 MB por arquivo"
        icon={<Upload size={18} />}
        themeColor="cyan"
      />

      {images.length > 0 ? (
        <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
          <SortableContext items={images.map((i) => i.id)} strategy={rectSortingStrategy}>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
              {images.map((img) => (
                <SortableProductImageCard
                  key={img.id}
                  image={img}
                  productId={productId}
                  onDelete={setDeleteId}
                  onAltChange={(id, alt) => setImages((prev) => prev.map((i) => (i.id === id ? { ...i, alt: alt || null } : i)))}
                />
              ))}
            </div>
          </SortableContext>
        </DndContext>
      ) : (
        <div className="flex flex-col items-center justify-center py-8 border border-dashed border-white/8">
          <p className="font-mono text-[11px] uppercase tracking-widest text-white/20">{"// "}Nenhuma imagem</p>
        </div>
      )}
    </div>
  );
}
