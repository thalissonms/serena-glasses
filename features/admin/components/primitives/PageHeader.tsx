/**
 * Component: PageHeader — cabeçalho padrão Cyber Terminal para páginas do painel admin.
 *
 * Exibe ícone em destaque, título uppercase em Poppins Black, subtítulo opcional em monospace
 * e slot de ações alinhado à direita.
 *
 * Usado em: /admin/settings, /admin/popups e /admin/integrations/*.
 */
import type { ReactNode } from "react";
import { clsx } from "clsx";
import type { LucideIcon } from "lucide-react";

interface PageHeaderProps {
  icon?: LucideIcon;
  title: string;
  subtitle?: string;
  actions?: ReactNode;
  className?: string;
}

export function PageHeader({
  icon: Icon,
  title,
  subtitle,
  actions,
  className,
}: PageHeaderProps) {
  return (
    <div
      className={clsx(
        "flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4 border-b border-white/10 pb-4",
        className,
      )}
    >
      <div className="space-y-1.5 min-w-0">
        <div className="flex items-center gap-3">
          {Icon && <Icon size={20} className="text-brand-pink shrink-0" />}
          <h1 className="font-poppins font-black text-2xl text-white uppercase tracking-wide">
            {title}
          </h1>
        </div>
        {subtitle && (
          <p className="font-mono text-[11px] uppercase tracking-[0.25em] text-white/35">
            {`// ${subtitle}`}
          </p>
        )}
      </div>
      {actions && <div className="flex items-center gap-2 shrink-0">{actions}</div>}
    </div>
  );
}
