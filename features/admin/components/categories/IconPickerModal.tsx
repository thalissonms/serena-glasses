/**
 * Component: IconPickerModal — seletor visual compartilhado de ícones de categoria no admin.
 */
"use client";

import { clsx } from "clsx";
import { Modal } from "@features/admin/components/primitives/Modal";
import { ALLOWED_CATEGORY_ICONS } from "@features/admin/consts/categoryIcons.const";
import { DynamicLucideIcon } from "@shared/components/DynamicLucideIcon";

interface Props {
  open: boolean;
  onClose: () => void;
  value: string;
  onChange: (icon: string) => void;
}

export function IconPickerModal({ open, onClose, value, onChange }: Props) {
  return (
    <Modal open={open} onOpenChange={(o) => !o && onClose()} title="Escolher Ícone" size="md">
      <div className="grid grid-cols-5 gap-2 max-h-72 overflow-y-auto scrollbar-admin">
        {ALLOWED_CATEGORY_ICONS.map((icon) => (
          <button
            key={icon}
            type="button"
            onClick={() => {
              onChange(icon);
              onClose();
            }}
            className={clsx(
              "flex flex-col items-center gap-1.5 p-3 border-2 transition-all duration-150",
              value === icon
                ? "border-brand-pink/60 bg-brand-pink/10 text-brand-pink shadow-[0_0_8px_rgba(255,0,182,0.2)]"
                : "border-white/8 bg-[#0a0a0a] text-white/40 hover:border-white/20 hover:text-white/70",
            )}
          >
            <DynamicLucideIcon name={icon} size={18} />
            <span className="font-mono text-[9px] uppercase tracking-wider truncate w-full text-center">
              {icon}
            </span>
          </button>
        ))}
      </div>
    </Modal>
  );
}
