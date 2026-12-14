"use client";
/**
 * Seleciona checkout desktop ou mobile em client para evitar dupla montagem do
 * Payment Brick e dupla cotação de frete sob o mesmo CheckoutFormProvider.
 */

import dynamic from "next/dynamic";
import { ResponsiveView } from "@shared/components/ResponsiveView";

const CheckoutContentPage = dynamic(
  () => import("./CheckoutContentPage"),
  { ssr: false },
);

const CheckoutModalContent = dynamic(
  () => import("./mobile/CheckoutModalContent"),
  { ssr: false },
);

export function CheckoutResponsiveView() {
  return (
    <ResponsiveView
      desktop={<CheckoutContentPage />}
      mobile={<CheckoutModalContent />}
    />
  );
}
