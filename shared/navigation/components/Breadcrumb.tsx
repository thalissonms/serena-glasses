/**
 * Component: Breadcrumb — trilha de navegação chanfrada no estilo Y2K da vitrine.
 *
 * Renderiza itens clicáveis com separador ChevronRight dentro de uma tag com borda
 * e sombra sólida deslocada para legibilidade em modo claro e escuro.
 *
 * Usado em: CheckoutHeader e fluxos de navegação da vitrine.
 */
import { ChevronRight } from "lucide-react";
import type { BreadcrumbItem } from "../types/breadcrumb.types";
import { SmartLink } from "@shared/components/SmartLink";

const Breadcrumb = ({ items }: { items: BreadcrumbItem[] }) => {
  return (
    <nav
      aria-label="Breadcrumb"
      className="mb-6 flex w-fit flex-wrap items-center gap-2 rounded-md border-2 border-brand-black/75 bg-brand-light-surface-2/90 px-3 py-1.5 font-poppins text-xs font-semibold tracking-wider text-brand-black/70 uppercase shadow-[2px_2px_0px] shadow-brand-purple/40 dark:border-brand-pink/60 dark:bg-brand-dark-surface-1/90 dark:text-brand-white/70 dark:shadow-brand-pink/40"
    >
      {items.map((item, index) => (
        <span key={index} className="flex items-center gap-2">
          {index > 0 && (
            <ChevronRight size={12} className="text-brand-pink dark:text-brand-pink-light" aria-hidden="true" />
          )}
          {item.url ? (
            <SmartLink
              href={item.url}
              className="transition-colors hover:text-brand-pink dark:hover:text-brand-pink-light"
            >
              {item.navs}
            </SmartLink>
          ) : (
            <span className="font-bold text-brand-black dark:text-brand-white">{item.navs}</span>
          )}
        </span>
      ))}
    </nav>
  );
};

export default Breadcrumb;
