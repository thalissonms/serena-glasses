/**
 * Component: StorefrontLoader — tela de carregamento Y2K com sublogo claro/escuro e sparkles.
 *
 * Mantém a viewport preenchida com o canvas em grade durante SSR, hidratação e imports
 * dinâmicos, exibindo sublogo-dark.png no modo claro e sublogo.png no modo escuro.
 *
 * Usado em: ResponsiveView, CheckoutResponsiveView, app/(app)/loading e app/(app)/cart.
 */
import Image from "next/image";
import { Y2K_PANEL_TITLE_MOBILE_CLASS, Y2KPanel, Y2KPanelHeader } from "./Y2KPanel";

export function StorefrontLoader() {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-label="Carregando"
      className="bg-grid fixed inset-0 z-100 flex flex-col items-center justify-center bg-brand-light-surface-0 px-6 text-brand-black dark:bg-brand-dark-surface-0 dark:text-brand-white"
    >
      <Y2KPanel className="w-full max-w-xs">
        <Y2KPanelHeader
          size="mobile"
          left={
            <span className={Y2K_PANEL_TITLE_MOBILE_CLASS}>
              Serena Glasses
            </span>
          }
          right={
            <span className="font-mono text-xs font-black text-brand-black" aria-hidden="true">
              ✦
            </span>
          }
        />
        <div className="flex flex-col items-center gap-4 px-8 py-8">
          <div className="relative flex items-center justify-center">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 -z-10 scale-90 rounded-full bg-brand-pink opacity-20 blur-2xl dark:bg-brand-purple/50"
            />
            <Image
              src="/logos/sublogo-dark.png"
              alt="Serena Glasses"
              width={240}
              height={202}
              priority
              className="h-auto w-28 object-contain sm:w-32 dark:hidden"
            />
            <Image
              src="/logos/sublogo.png"
              alt="Serena Glasses"
              width={240}
              height={202}
              priority
              className="hidden h-auto w-28 object-contain sm:w-32 dark:block"
            />
          </div>

          <div className="flex items-center justify-center gap-2" aria-hidden="true">
            <div className="h-0.5 w-10 bg-brand-pink/50 dark:bg-brand-pink-light/40" />
            <span className="text-sm text-brand-pink dark:text-brand-pink-light">✦</span>
            <div className="h-0.5 w-10 bg-brand-pink/50 dark:bg-brand-pink-light/40" />
          </div>

          <Image
            src="/loaders/sparkles-loader.gif"
            width={40}
            height={40}
            alt=""
            aria-hidden="true"
            unoptimized
            className="h-10 w-10 object-contain"
          />
        </div>
      </Y2KPanel>
    </div>
  );
}
