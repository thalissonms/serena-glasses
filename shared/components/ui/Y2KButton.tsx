"use client";
/**
 * Component: Y2KButton — botão e link glossy chanfrado no estilo de ProductCardActions.
 *
 * Replica brilho especular, borda interna de relevo e glow neon no hover nas variantes
 * primary, secondary e ghost, renderizando SmartLink ou âncora externa quando há `href`.
 *
 * Usado em: Cart, Checkout, OrderTrack, Wishlist e wizard mobile do checkout.
 */
import clsx from "clsx";
import { Loader2 } from "lucide-react";
import { SmartLink } from "@shared/components/SmartLink";
import type { MouseEventHandler, ReactNode } from "react";

type ButtonVariant = "primary" | "secondary" | "ghost";
type ButtonSize = "default" | "sm" | "lg";

export interface Y2KButtonProps {
  children: ReactNode;
  variant?: ButtonVariant;
  size?: ButtonSize;
  fullWidth?: boolean;
  href?: string;
  external?: boolean;
  type?: "button" | "submit" | "reset";
  form?: string;
  disabled?: boolean;
  loading?: boolean;
  onClick?: MouseEventHandler<HTMLElement>;
  ariaLabel?: string;
  className?: string;
}

const SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: "px-3.5 py-2 text-xs gap-1.5",
  default: "px-5 py-2.5 text-sm gap-2",
  lg: "px-6 py-3.5 text-sm gap-2",
};

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    "border-3 border-brand-pink/90 bg-brand-black/90 text-brand-white/90 hover:bg-brand-black hover:text-brand-pink hover:shadow-[0_0_16px] hover:shadow-brand-pink/40 dark:border-brand-black/50 dark:bg-brand-pink-light/90 dark:text-brand-black/90 dark:hover:border-brand-purple dark:hover:text-brand-purple/90 dark:hover:shadow-brand-purple/40",
  secondary:
    "border-[2.5px] border-brand-black bg-brand-pink/90 text-brand-white hover:bg-brand-pink hover:text-brand-light-surface-0 dark:border-brand-black/40 dark:bg-brand-white/90 dark:text-brand-black/90 dark:hover:border-brand-purple/90 dark:hover:text-brand-purple/90",
  ghost:
    "border-2 border-brand-black/80 bg-brand-light-surface-0 text-brand-black hover:border-brand-pink hover:text-brand-pink dark:border-brand-pink/70 dark:bg-brand-dark-surface-0 dark:text-brand-white dark:hover:border-brand-pink-light dark:hover:text-brand-pink-light",
};

const SHEEN_CLASSES: Record<ButtonVariant, string> = {
  primary: "bg-brand-white/15",
  secondary: "bg-brand-white/30",
  ghost: "bg-brand-white/20 dark:bg-brand-white/5",
};

export function Y2KButton({
  children,
  variant = "primary",
  size = "default",
  fullWidth = false,
  href,
  external = false,
  type = "button",
  form,
  disabled = false,
  loading = false,
  onClick,
  ariaLabel,
  className,
}: Y2KButtonProps) {
  const isDisabled = disabled || loading;
  const classes = clsx(
    "group relative isolate inline-flex items-center justify-center rounded-md font-mono font-extrabold tracking-widest uppercase transition-all duration-300",
    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-pink focus-visible:ring-offset-2 dark:focus-visible:ring-offset-brand-dark-surface-0",
    SIZE_CLASSES[size],
    VARIANT_CLASSES[variant],
    fullWidth && "w-full",
    isDisabled ? "cursor-not-allowed opacity-50" : "cursor-pointer active:translate-y-0.5",
    className,
  );

  const inner = (
    <>
      <span className="relative z-10 flex items-center justify-center gap-2 whitespace-nowrap">
        {loading ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            <span className="sr-only">{children}</span>
          </>
        ) : (
          children
        )}
      </span>
      <span
        aria-hidden="true"
        className={clsx("pointer-events-none absolute top-0 left-0 z-0 h-[75%] w-[96%] rounded-t-md rounded-br-xl", SHEEN_CLASSES[variant])}
      />
      <span
        aria-hidden="true"
        className={clsx(
          "pointer-events-none absolute inset-0 z-0 rounded-sm border-2",
          variant === "primary"
            ? "border-t-brand-white/10 border-r-brand-white/25 border-b-brand-white/10 border-l-brand-white/25"
            : "border-t-brand-black/20 border-r-brand-black/40 border-b-brand-black/20 border-l-brand-black/40",
        )}
      />
    </>
  );

  if (href && !isDisabled) {
    return external ? (
      <a href={href} target="_blank" rel="noopener noreferrer" aria-label={ariaLabel} className={classes}>{inner}</a>
    ) : (
      <SmartLink href={href} aria-label={ariaLabel} onClick={onClick} className={classes}>{inner}</SmartLink>
    );
  }
  return <button type={type} form={form} disabled={isDisabled} onClick={onClick} aria-label={ariaLabel} className={classes}>{inner}</button>;
}
