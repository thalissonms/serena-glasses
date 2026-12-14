/**
 * Component: DateInput — campo de data com calendário popup Y2K usando CalendarGrid compartilhado.
 */
"use client";

import clsx from "clsx";
import { Calendar } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { InputError, InputLabel, inputCls, type InputVariant } from "@shared/components/forms/inputs/_shared";
import { CalendarGrid, getCalendarStyles } from "@shared/components/forms/inputs/CalendarGrid";

function parseISODate(iso: string | undefined): Date | null {
  if (!iso) return null;
  const d = new Date(`${iso}T12:00:00`);
  return isNaN(d.getTime()) ? null : d;
}

function toISODate(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

function formatDisplay(iso: string | undefined): string {
  const d = parseISODate(iso);
  if (!d) return "";
  return `${String(d.getDate()).padStart(2, "0")}/${String(d.getMonth() + 1).padStart(2, "0")}/${d.getFullYear()}`;
}

export interface DateInputProps {
  label?: string;
  placeholder?: string;
  value?: string;
  onChange?: (value: string) => void;
  onBlur?: () => void;
  disabled?: boolean;
  required?: boolean;
  error?: string;
  id?: string;
  minYear?: number;
  maxYear?: number;
  openUpward?: boolean;
  className?: string;
  variant?: InputVariant;
}

export function DateInput({
  label,
  placeholder = "DD/MM/AAAA",
  value,
  onChange,
  onBlur,
  disabled,
  required,
  error,
  id,
  minYear = 1900,
  maxYear = new Date().getFullYear() + 10,
  openUpward = false,
  className,
  variant = "checkout",
}: DateInputProps) {
  const today = new Date();
  const parsed = parseISODate(value);
  const [isOpen, setIsOpen] = useState(false);
  const [mode, setMode] = useState<"days" | "months" | "years">("days");
  const [viewYear, setViewYear] = useState(parsed?.getFullYear() ?? today.getFullYear());
  const [viewMonth, setViewMonth] = useState(parsed?.getMonth() ?? today.getMonth());
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function onClickOutside(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
        onBlur?.();
      }
    }
    document.addEventListener("mousedown", onClickOutside);
    return () => document.removeEventListener("mousedown", onClickOutside);
  }, [onBlur]);

  const styles = getCalendarStyles(variant);

  return (
    <div ref={containerRef} className={clsx("flex flex-col relative", className)}>
      {label && <InputLabel htmlFor={id} label={label} required={required} variant={variant} />}
      <button
        id={id}
        type="button"
        onClick={() => { if (!disabled) { setMode("days"); setIsOpen((v) => !v); } }}
        disabled={disabled}
        className={clsx(inputCls(error, "flex items-center justify-between text-left", variant), isOpen && !error && "border-brand-pink")}
      >
        <span className={clsx("font-inter text-sm", !value && (styles.isAdmin ? "text-gray-500" : "text-gray-400"))}>
          {value ? formatDisplay(value) : placeholder}
        </span>
        <Calendar size={15} className={clsx("shrink-0 ml-2", styles.isAdmin ? "text-gray-500" : "text-gray-400")} />
      </button>

      {isOpen && (
        <div className={clsx(styles.popupCls, openUpward ? "bottom-full mb-2" : "top-full mt-2")}>
          <CalendarGrid
            mode={mode}
            viewYear={viewYear}
            viewMonth={viewMonth}
            minYear={minYear}
            maxYear={maxYear}
            selectedDate={parsed}
            variant={variant}
            onModeChange={setMode}
            onYearChange={setViewYear}
            onMonthChange={setViewMonth}
            onSelectDay={(day) => { onChange?.(toISODate(new Date(viewYear, viewMonth, day))); setIsOpen(false); }}
          />
          {mode === "days" && (
            <div className={clsx(styles.dividerCls, "text-center")}>
              <button
                type="button"
                onClick={() => {
                  onChange?.(toISODate(today));
                  setViewYear(today.getFullYear());
                  setViewMonth(today.getMonth());
                  setIsOpen(false);
                }}
                className={clsx("font-poppins text-xs font-black uppercase tracking-wider hover:text-brand-pink transition-colors", styles.isAdmin ? "text-gray-500" : "text-gray-400")}
              >
                Hoje
              </button>
            </div>
          )}
        </div>
      )}
      <InputError message={error} variant={variant} />
    </div>
  );
}
