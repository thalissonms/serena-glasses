/**
 * Component: EmptyListMobile — estado vazio reutilizável para listas e modais mobile.
 *
 * Usa h2 para não duplicar o h1 do cabeçalho do modal e aceita ação opcional de retorno.
 *
 * Usado em: CartMobileContent, WishlistMobileContent e SearchMobileResults.
 */
import type { ReactNode } from "react";
import Logo from "@shared/components/layout/Logos/Logo";

export interface EmptyListMobileProps {
  mainText: string;
  subText: string;
  icon: ReactNode;
  action?: ReactNode;
}

export function EmptyListMobile({ mainText, subText, icon, action }: EmptyListMobileProps) {
  return (
    <div className="flex h-[calc(100vh-200px)] flex-col items-center justify-center gap-4 overflow-hidden p-2 px-6 text-center">
      <div className="relative">
        <Logo className="w-30 text-brand-pink/20 dark:text-brand-pink-light/20" />
      </div>
      <div>
        <h2 className="mb-3 font-mono text-3xl leading-none font-bold text-brand-black/80 uppercase dark:text-white">
          {mainText}
        </h2>
        <div className="flex items-center justify-center py-1">
          {icon}
        </div>
        <p className="mx-auto max-w-xs font-poppins text-sm text-brand-black/60 italic dark:text-brand-white/60">
          {subText}
        </p>
        {action && <div className="mt-6 flex justify-center">{action}</div>}
      </div>
    </div>
  );
}
