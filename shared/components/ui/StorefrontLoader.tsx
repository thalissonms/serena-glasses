/**
 * Component: StorefrontLoader — splash minimalista com SVG animado e glow por tema.
 *
 * Mantém a viewport preenchida com o canvas .bg-grid durante SSR, hidratação e imports
 * dinâmicos, exibindo sparkles-logo-loader.svg (claro, glow rosa) e dark (roxo).
 *
 * Usado em: ResponsiveView, CheckoutResponsiveView, app/(app)/loading e app/(app)/cart.
 */
import Image from "next/image";

export function StorefrontLoader() {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-label="Carregando"
      className="bg-grid fixed inset-0 z-100 flex items-center justify-center overflow-hidden bg-brand-light-surface-0 px-6 dark:bg-brand-dark-surface-0"
    >
      <div className="relative isolate flex items-center justify-center">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 left-1/2 -z-10 h-96 w-96 -translate-x-1/2 -translate-y-1/2 rounded-full bg-brand-pink/20 blur-[110px] sm:h-108 sm:w-108 md:h-120 md:w-120 dark:bg-brand-purple/15"
        />
        <Image
          src="/loaders/sparkles-logo-loader.svg"
          alt="Serena Glasses"
          width={864}
          height={864}
          priority
          unoptimized
          className="relative z-10 h-auto w-144 shrink-0 translate-x-[6.7%] translate-y-[8.1%] object-contain drop-shadow-[4px_4px_0px_var(--brand-black)] sm:w-192 md:w-216 dark:hidden"
        />
        <Image
          src="/loaders/sparkles-logo-loader-dark.svg"
          alt="Serena Glasses"
          width={864}
          height={864}
          priority
          unoptimized
          className="relative z-10 hidden h-auto w-144 shrink-0 translate-x-[6.7%] translate-y-[8.1%] object-contain drop-shadow-[4px_4px_0px_var(--brand-purple)] sm:w-192 md:w-216 dark:block"
        />
      </div>
    </div>
  );
}
