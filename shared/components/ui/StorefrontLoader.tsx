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
          className="pointer-events-none absolute -z-10 h-56 w-56 rounded-full bg-brand-pink/40 blur-[72px] sm:h-64 sm:w-64 dark:bg-brand-purple/60"
        />
        <Image
          src="/loaders/sparkles-logo-loader.svg"
          alt="Serena Glasses"
          width={240}
          height={240}
          priority
          unoptimized
          className="relative z-10 h-auto w-44 object-contain sm:w-52 dark:hidden"
        />
        <Image
          src="/loaders/sparkles-logo-loader-dark.svg"
          alt="Serena Glasses"
          width={240}
          height={240}
          priority
          unoptimized
          className="relative z-10 hidden h-auto w-44 object-contain sm:w-52 dark:block"
        />
      </div>
    </div>
  );
}
