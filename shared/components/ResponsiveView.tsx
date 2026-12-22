/**
 * Component: ResponsiveView — alterna entre UI desktop e mobile sem montar ambas simultaneamente.
 *
 * Exibe StorefrontLoader como fallback de SSR e hidratação para evitar flash do rodapé antes do mount.
 *
 * Usado em: HomePage, ProductsPage, ProductDetailPage, SearchPage, WishlistPage e CheckoutResponsiveView.
 */
"use client";

import type { ReactNode } from "react";
import { StorefrontLoader } from "@shared/components/ui/StorefrontLoader";
import { useIsDesktop } from "@shared/hooks/useIsDesktop";
import { useMounted } from "@shared/hooks/useMounted";

interface ResponsiveViewProps {
  desktop: ReactNode;
  mobile: ReactNode;
  ssrFallback?: ReactNode;
}

export function ResponsiveView({
  desktop,
  mobile,
  ssrFallback = <StorefrontLoader />,
}: ResponsiveViewProps) {
  const mounted = useMounted();
  const isDesktop = useIsDesktop();

  if (!mounted) return <>{ssrFallback}</>;
  return <>{isDesktop ? desktop : mobile}</>;
}
