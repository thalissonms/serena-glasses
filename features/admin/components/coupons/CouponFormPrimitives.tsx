/**
 * Primitivos visuais compartilhados do formulário de criação e edição de cupons.
 */
import type { ReactNode } from "react";
import { AlertCircle } from "lucide-react";

export function CouponSectionLabel({ children }: { children: ReactNode }) {
  return (
    <h3 className="mb-4 border-b border-brand-pink/10 pb-2 font-mono text-[11px] tracking-[0.35em] text-brand-pink/70 uppercase">
      {`// ${children}`}
    </h3>
  );
}

export function CouponFieldError({ message }: { message?: string }) {
  if (!message) return null;
  return (
    <p className="mt-1.5 flex items-center gap-1.5 font-mono text-[11px] tracking-wider text-red-400 uppercase">
      <AlertCircle size={12} />
      {message}
    </p>
  );
}

export function CouponToggle({
  checked,
  onChange,
  label,
}: {
  checked: boolean;
  onChange: (v: boolean) => void;
  label: string;
}) {
  return (
    <button type="button" onClick={() => onChange(!checked)} className="group flex items-center gap-3">
      <span
        className={`relative w-10 h-5 border transition-all duration-200 shrink-0 ${
          checked ? "bg-brand-pink/15 border-brand-pink/50" : "bg-white/4 border-white/10"
        }`}
      >
        <span
          className={`absolute top-0.5 w-4 h-4 transition-all duration-200 ${
            checked
              ? "left-5 bg-brand-pink shadow-[0_0_8px_rgba(255,0,182,0.5)]"
              : "left-0.5 bg-white/20"
          }`}
        />
      </span>
      <span className="font-mono text-[12px] tracking-wider text-white/60 uppercase transition-colors group-hover:text-white/80">
        {`// ${label}`}
      </span>
    </button>
  );
}

export function CouponRadioOption<T extends string>({
  value,
  current,
  onSelect,
  label,
  icon,
  description,
}: {
  value: T;
  current: T;
  onSelect: (v: T) => void;
  label: string;
  icon?: ReactNode;
  description?: string;
}) {
  const selected = value === current;
  return (
    <button
      type="button"
      onClick={() => onSelect(value)}
      className={`flex items-center gap-3 px-4 py-3 border text-left transition-all duration-150 ${
        selected
          ? "border-brand-pink/50 bg-brand-pink/6 shadow-[inset_1px_1px_0_rgba(255,0,182,0.12)]"
          : "border-white/8 hover:border-white/20 bg-white/2"
      }`}
    >
      <span
        className={`shrink-0 w-3 h-3 border transition-all duration-150 ${
          selected
            ? "border-brand-pink bg-brand-pink shadow-[0_0_6px_rgba(255,0,182,0.5)]"
            : "border-white/20"
        }`}
      />
      {icon && (
        <span className={`shrink-0 ${selected ? "text-brand-pink" : "text-white/25"}`}>{icon}</span>
      )}
      <div className="min-w-0 flex-1">
        <p className={`font-mono text-[12px] uppercase tracking-wider ${selected ? "text-white" : "text-white/50"}`}>
          {label}
        </p>
        {description && (
          <p className="mt-0.5 font-mono text-[10px] text-white/25">{`// ${description}`}</p>
        )}
      </div>
    </button>
  );
}
