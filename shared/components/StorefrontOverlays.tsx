/**
 * Component: StorefrontOverlays — carrega overlays globais da vitrine sob demanda no cliente.
 */
"use client";

import dynamic from "next/dynamic";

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
      <ReviewsOverlay />
      <CapturePopupTrigger />
    </>
  );
}
