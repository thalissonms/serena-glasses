"use client";
/**
 * Component: StorefrontOverlays — carrega overlays globais da vitrine sob demanda no cliente.
 *
 * Monta ProductModal uma única vez na árvore raiz para pré-aquecer o chunk e evitar
 * re-renderização das grades de produtos ao abrir/fechar a visualização rápida.
 *
 * Usado em: src/app/(app)/layout.tsx.
 */
import dynamic from "next/dynamic";

const ProductModal = dynamic(
  () => import("@features/products/components/modal/ProductModal"),
  { ssr: false },
);

const ReviewsOverlay = dynamic(
  () => import("@features/products/components/ReviewsOverlay").then((m) => m.ReviewsOverlay),
  { ssr: false },
);

const CapturePopupTrigger = dynamic(
  () => import("@shared/components/CapturePopupTrigger").then((m) => m.CapturePopupTrigger),
  { ssr: false },
);

export function StorefrontOverlays() {
  return (
    <>
      <ProductModal />
      <ReviewsOverlay />
      <CapturePopupTrigger />
    </>
  );
}
