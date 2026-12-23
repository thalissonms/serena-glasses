/**
 * Component: Y2KPanel — container chanfrado e cabeçalho glossy no estilo Y2K da vitrine.
 *
 * Replica a moldura de borda dupla e sombra sólida deslocada de ProductCardY2K e a faixa
 * rosa com brilho especular de ProductCardHeader em variantes desktop e mobile.
 *
 * Usado em: CartPageContent, Checkout, OrderTrack, WishlistPageContent e ManutencaoPage.
 */
import clsx from "clsx";
import type { ReactNode } from "react";

type PanelSize = "default" | "mobile";

interface Y2KPanelProps {
  children: ReactNode;
  size?: PanelSize;
  className?: string;
}

export function Y2KPanel({ children, size = "default", className }: Y2KPanelProps) {
  const isMobile = size === "mobile";

  return (
    <div
      className={clsx(
        "relative flex flex-col bg-brand-light-surface-2 transition-colors dark:bg-brand-dark-surface-1",
        isMobile
          ? "rounded-md border-2 border-brand-black/75 shadow-[3px_3px_0px] shadow-brand-purple dark:shadow-brand-pink/90"
          : "rounded-lg border-4 border-brand-black/75 shadow-[4px_4px_0px] shadow-brand-purple sm:shadow-[5px_5px_0px] lg:shadow-[6px_6px_0px] dark:shadow-brand-pink/90",
        className,
      )}
    >
      {children}
    </div>
  );
}

export const Y2K_PANEL_TITLE_CLASS =
  "font-mono text-base font-black tracking-wider text-brand-black uppercase sm:text-xl";

export const Y2K_PANEL_TITLE_MOBILE_CLASS =
  "font-mono text-sm font-black tracking-wider text-brand-black uppercase sm:text-base";

interface Y2KPanelHeaderProps {
  left?: ReactNode;
  right?: ReactNode;
  size?: PanelSize;
  className?: string;
}

export function Y2KPanelHeader({
  left,
  right,
  size = "default",
  className,
}: Y2KPanelHeaderProps) {
  const isMobile = size === "mobile";

  return (
    <div className={clsx("relative z-10 w-full", isMobile ? "p-1.5" : "p-2", className)}>
      <div
        className={clsx(
          "relative isolate w-full border-brand-black/75 bg-brand-pink-light/60 pt-1 pr-[1.5%] dark:bg-brand-pink-light/90",
          isMobile ? "rounded-md border-2" : "rounded-lg border-4",
        )}
      >
        <div
          className={clsx(
            "relative isolate bg-brand-pink/75 dark:bg-brand-pink/80",
            isMobile
              ? "rounded-e-md rounded-tl-md rounded-bl-sm pt-1.5 pr-2.5 pb-2.5 pl-3"
              : "rounded-e-lg rounded-tl-lg rounded-bl-sm pt-1 pr-3.5 pb-1 pl-4",
          )}
        >
          <div className="relative z-10 flex items-center justify-between gap-2">
            <div className="min-w-0 flex-1">{left}</div>
            {right && <div className="shrink-0">{right}</div>}
          </div>
          <div
            aria-hidden="true"
            className={clsx(
              "pointer-events-none absolute top-0 right-0 z-0 bg-brand-white/30",
              isMobile ? "bottom-1 left-1.5 rounded-bl-md" : "bottom-1.5 left-2 rounded-bl-lg",
            )}
          />
        </div>
      </div>
    </div>
  );
}
