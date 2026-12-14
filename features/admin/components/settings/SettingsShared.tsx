/**
 * Primitivos compartilhados dos formulários de configurações globais em `/admin/settings`.
 */
"use client";

import type { ReactNode } from "react";
import { clsx } from "clsx";
import { ChevronDown, ChevronRight, Loader2, Save, type LucideIcon } from "lucide-react";
import {
  SETTINGS_ERROR_CLS as errorCls,
  SETTINGS_HELPER_CLS as helperCls,
  SETTINGS_INPUT_CLS as inputCls,
  SETTINGS_LABEL_CLS as labelCls,
} from "@features/admin/consts/adminFormStyles.const";
import type { SettingKey, SettingValue } from "@shared/schemas/siteSettings.schema";

export { errorCls, helperCls, inputCls, labelCls };

export function parseSettings<T extends object>(raw: unknown, fallback: T): T {
  if (!raw || typeof raw !== "object") return fallback;
  return { ...fallback, ...(raw as Partial<T>) };
}

export async function patchSetting<K extends SettingKey>(
  key: K,
  payload: SettingValue<K>,
): Promise<void> {
  const res = await fetch(`/api/admin/site-settings/${key}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    const body = (await res.json().catch(() => ({}))) as { error?: string };
    throw new Error(body.error ?? "Erro ao salvar configuração");
  }
}

export function ToggleField({
  checked,
  onChange,
  label,
}: {
  checked: boolean;
  onChange: (value: boolean) => void;
  label: string;
}) {
  return (
    <label className="inline-flex items-center gap-3 cursor-pointer select-none">
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={clsx(
          "w-10 h-5 border transition-colors relative",
          checked ? "bg-brand-pink/30 border-brand-pink" : "bg-[#0a0a0a] border-white/15",
        )}
      >
        <span
          className={clsx(
            "block w-3.5 h-3.5 bg-white transition-transform",
            checked ? "translate-x-5 bg-brand-pink" : "translate-x-0.5 bg-white/40",
          )}
        />
      </button>
      <span className="font-mono text-[12px] uppercase tracking-wider text-white/70">{label}</span>
    </label>
  );
}

export function SaveButton({ saving }: { saving: boolean }) {
  return (
    <button
      type="submit"
      disabled={saving}
      className="inline-flex items-center gap-2 border-2 border-brand-pink/50 bg-brand-pink/15 text-brand-pink font-mono text-[12px] uppercase tracking-widest px-5 py-2.5 hover:bg-brand-pink/25 transition-colors disabled:opacity-40"
    >
      {saving ? <Loader2 size={14} className="animate-spin" /> : <Save size={14} />}
      {saving ? "Salvando..." : "Salvar"}
    </button>
  );
}

export function AccordionPanel({
  title,
  icon: Icon,
  isOpen,
  onToggle,
  children,
}: {
  title: string;
  icon: LucideIcon;
  isOpen: boolean;
  onToggle: () => void;
  children: ReactNode;
}) {
  return (
    <div className="border border-brand-pink/25 bg-[#050505]">
      <button
        type="button"
        onClick={onToggle}
        className="w-full flex items-center justify-between px-4 py-3.5 text-left hover:bg-white/2 transition-colors"
      >
        <span className="flex items-center gap-2.5 font-mono text-[13px] uppercase tracking-widest text-white/80">
          <Icon size={16} className="text-brand-pink" />
          {title}
        </span>
        {isOpen ? (
          <ChevronDown size={16} className="text-brand-pink" />
        ) : (
          <ChevronRight size={16} className="text-white/30" />
        )}
      </button>
      {isOpen && <div className="px-5 pb-5 pt-3 border-t border-white/5">{children}</div>}
    </div>
  );
}
