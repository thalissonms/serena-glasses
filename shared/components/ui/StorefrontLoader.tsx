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
      className="bg-grid fixed inset-0 z-100 flex items-center justify-center bg-brand-light-surface-0 px-6 dark:bg-brand-dark-surface-0"
    >
      <div className="relative isolate flex items-center justify-center">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 left-1/2 -z-10 h-64 w-64 -translate-x-1/2 -translate-y-1/2 rounded-full bg-brand-pink/20 blur-[80px] sm:h-72 sm:w-72 md:h-80 md:w-80 dark:bg-brand-purple/35"
        />
        <Image
          src="/loaders/sparkles-logo-loader.svg"
          alt="Serena Glasses"
          width={576}
          height={576}
          priority
          unoptimized
          className="relative z-10 h-auto w-96 max-w-[90vw] translate-x-[6.7%] translate-y-[8.1%] object-contain sm:w-128 md:w-144 dark:hidden"
        />
        <Image
          src="/loaders/sparkles-logo-loader-dark.svg"
          alt="Serena Glasses"
          width={576}
          height={576}
          priority
          unoptimized
          className="relative z-10 hidden h-auto w-96 max-w-[90vw] translate-x-[6.7%] translate-y-[8.1%] object-contain sm:w-128 md:w-144 dark:block"
        />
      </div>
    </div>
  );
}
