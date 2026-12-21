/**
 * Component: ResponsiveView — alterna entre UI desktop e mobile sem montar ambas simultaneamente.
 */
"use client";

import type { ReactNode } from "react";
import { useIsDesktop } from "@shared/hooks/useIsDesktop";
import { useMounted } from "@shared/hooks/useMounted";

interface ResponsiveViewProps {
  desktop: ReactNode;
  mobile: ReactNode;
  ssrFallback?: ReactNode;
}

export function ResponsiveView({ desktop, mobile, ssrFallback = null }: ResponsiveViewProps) {
  const mounted = useMounted();
  const isDesktop = useIsDesktop();

  if (!mounted) return <>{ssrFallback}</>;
  return <>{isDesktop ? desktop : mobile}</>;
}
