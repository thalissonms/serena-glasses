"use client";
/**
 * Component: MobileStepButton — botão de avanço das etapas mobile delegado a Y2KButton.
 *
 * Mantém a interface das etapas do wizard e adiciona seta ArrowRight automaticamente na
 * variante primary quando não está carregando.
 *
 * Usado em: etapas mobile do checkout.
 */
import { ArrowRight } from "lucide-react";
import { Y2KButton } from "@shared/components/ui/Y2KButton";
import type { ReactNode } from "react";

interface MobileStepButtonProps {
  onClick: () => void;
  disabled?: boolean;
  loading?: boolean;
  children: ReactNode;
  variant?: "primary" | "ghost";
}

export function MobileStepButton({
  onClick,
  disabled,
  loading,
  children,
  variant = "primary",
}: MobileStepButtonProps) {
  return (
    <Y2KButton
      type="button"
      onClick={onClick}
      disabled={disabled}
      loading={loading}
      variant={variant}
      size="lg"
      fullWidth
    >
      {children}
      {variant === "primary" && <ArrowRight size={16} strokeWidth={3} aria-hidden="true" />}
    </Y2KButton>
  );
}
