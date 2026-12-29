"use client";
/**
 * Component: Sidebar — navegação lateral retrátil e grupos expansíveis do painel admin.
 *
 * Renderiza marca com badge `[ADMIN]` sem sobreposição, controla expansão por rota ativa e logout.
 *
 * Usado em: AdminV2Shell.
 */

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { clsx } from "clsx";
import { LogOut, X } from "lucide-react";
import {
  ADMIN_NAV_GROUPS,
  isAdminNavActive,
} from "@features/admin/consts/sidebarNav.const";
import Logo from "@shared/components/layout/Logos/Logo";
import { supabase } from "@shared/lib/supabase/client";

interface SidebarProps {
  isOpen?: boolean;
  onClose?: () => void;
}

export default function Sidebar({ isOpen = false, onClose }: SidebarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [expandedGroups, setExpandedGroups] = useState<Set<string>>(() => {
    const activeGroup = ADMIN_NAV_GROUPS.find((g) =>
      g.items.some((item) => isAdminNavActive(pathname, item)),
    );
    return activeGroup ? new Set([activeGroup.id]) : new Set();
  });

  useEffect(() => {
    const activeGroup = ADMIN_NAV_GROUPS.find((g) =>
      g.items.some((item) => isAdminNavActive(pathname, item)),
    );
    if (activeGroup) {
      setExpandedGroups((prev) => new Set(prev).add(activeGroup.id));
    }
    onClose?.();
  }, [pathname, onClose]);

  function toggleGroup(id: string) {
    setExpandedGroups((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  async function handleLogout() {
    await supabase.auth.signOut();
    router.replace("/admin/login");
    router.refresh();
  }

  return (
    <>
      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-[#050505]/80 backdrop-blur-sm md:hidden"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      <aside
        className={clsx(
          "fixed inset-y-0 left-0 z-50 flex h-screen w-60 shrink-0 flex-col overflow-hidden border-r border-white/5 bg-[#050505] transition-transform duration-300 md:static md:translate-x-0",
          isOpen ? "translate-x-0" : "-translate-x-full",
        )}
      >
        <div className="relative flex shrink-0 items-center justify-between border-b border-white/5 px-4 py-3">
          <div className="flex w-full flex-col items-center gap-1.5">
            <Logo className="w-36 text-brand-pink-light" />
            <span className="border border-brand-pink/30 bg-brand-pink/8 px-2 py-0.5 font-mono text-[10px] font-medium tracking-[0.25em] text-brand-pink-light uppercase">
              [ADMIN]
            </span>
          </div>
          {onClose && (
            <button
              type="button"
              onClick={onClose}
              aria-label="Fechar menu"
              className="absolute right-3 top-3 p-1.5 text-white/50 hover:text-white md:hidden"
            >
              <X size={18} />
            </button>
          )}
        </div>

        <nav className="scrollbar-admin flex flex-1 flex-col gap-1 overflow-y-auto px-2 py-3">
          {ADMIN_NAV_GROUPS.map((group) => {
            const isExpanded = expandedGroups.has(group.id);
            const hasActiveChild = group.items.some((item) => isAdminNavActive(pathname, item));

            return (
              <div key={group.id} className="flex flex-col">
                <button
                  type="button"
                  onClick={() => toggleGroup(group.id)}
                  className={clsx(
                    "flex w-full items-center justify-between px-3 py-2.5 text-left font-mono text-[11px] tracking-[0.2em] uppercase transition-all duration-150",
                    isExpanded
                      ? "text-brand-pink"
                      : "text-white/40 hover:bg-white/3 hover:text-white/70",
                    hasActiveChild && !isExpanded && "border-l-2 border-brand-pink/50 pl-2.5",
                  )}
                >
                  <span>{`// ${group.label}`}</span>
                  <span className="font-mono text-[11px] opacity-60">
                    {isExpanded ? "[-]" : "[+]"}
                  </span>
                </button>

                <div
                  className={clsx(
                    "ml-0.5 flex flex-col gap-1 overflow-hidden transition-all duration-300",
                    isExpanded
                      ? "mt-1 mb-3 max-h-[800px] opacity-100"
                      : "mt-0 mb-0 max-h-0 opacity-0",
                  )}
                >
                  {group.items.map((item) => {
                    const active = isAdminNavActive(pathname, item);
                    const Icon = item.icon;
                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        className={clsx(
                          "group relative flex items-center gap-2.5 px-3 py-2 font-mono text-[13px] tracking-widest uppercase transition-all duration-150",
                          active
                            ? "bg-brand-pink/8 text-brand-pink"
                            : "text-white/40 hover:bg-white/3 hover:text-white/80",
                        )}
                      >
                        {active && (
                          <span className="absolute top-1 bottom-1 left-0 w-[2px] bg-brand-pink shadow-[inset_0_0_15px_rgba(255,0,182,0.2)]" />
                        )}
                        <Icon
                          size={15}
                          strokeWidth={2}
                          className={
                            active ? "text-brand-pink" : "text-white/20 group-hover:text-white/50"
                          }
                        />
                        <span className="min-w-0 flex-1 truncate">{item.label}</span>
                        {item.scaffold && (
                          <span className="h-1.5 w-1.5 shrink-0 bg-brand-yellow/30" />
                        )}
                      </Link>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </nav>

        <div className="shrink-0 border-t border-white/5 p-2">
          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full items-center gap-2.5 px-3 py-2 font-mono text-[11px] tracking-widest text-white/20 uppercase transition-all duration-150 hover:bg-white/3 hover:text-red-400"
          >
            <LogOut size={14} />
            Sair do sistema
          </button>
        </div>
      </aside>
    </>
  );
}
