/**
 * Component: StorefrontLoader — splash screen centralizado com logo da Serena e sparkles GIF.
 *
 * Mantém a viewport preenchida durante SSR, hidratação e imports dinâmicos para evitar flash do rodapé.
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
      className="fixed inset-0 z-[100] flex flex-col items-center justify-center gap-4 bg-brand-light-surface-0 px-6 dark:bg-brand-dark-surface-0"
    >
      <div className="relative flex items-center justify-center">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -z-10 scale-75 rounded-full bg-brand-pink opacity-25 blur-3xl dark:bg-brand-purple/60"
        />
        <Image
          src="/logos/logo-stick-gradient-main.png"
          alt="Serena Glasses"
          width={900}
          height={900}
          priority
          className="h-auto w-44 object-contain drop-shadow-xl sm:w-52 md:w-60 dark:hidden"
        />
        <Image
          src="/logos/logo-stick-pink-main-dark.png"
          alt="Serena Glasses"
          width={900}
          height={900}
          priority
          className="hidden h-auto w-44 object-contain drop-shadow-xl sm:w-52 md:w-60 dark:block"
        />
      </div>
      <Image
        src="/loaders/sparkles-loader.gif"
        width={44}
        height={44}
        alt=""
        aria-hidden="true"
        unoptimized
        className="h-11 w-11 object-contain"
      />
    </div>
  );
}
