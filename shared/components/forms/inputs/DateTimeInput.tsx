/**
 * Component: DateTimeInput — campo de data e hora usando CalendarGrid compartilhado.
 */
"use client";

import clsx from "clsx";
import { Calendar, Clock } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { InputError, InputLabel, inputCls, type InputVariant } from "@shared/components/forms/inputs/_shared";
import { CalendarGrid, getCalendarStyles } from "@shared/components/forms/inputs/CalendarGrid";

function parseISODateTime(iso: string | undefined): Date | null {
  if (!iso) return null;
  const d = new Date(iso);
  return isNaN(d.getTime()) ? null : d;
}

function formatDisplay(iso: string | undefined): string {
  const d = parseISODateTime(iso);
  if (!d) return "";
  const dd = String(d.getDate()).padStart(2, "0");
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const hh = String(d.getHours()).padStart(2, "0");
  const min = String(d.getMinutes()).padStart(2, "0");
  return `${dd}/${mm}/${d.getFullYear()} ${hh}:${min}`;
}

export interface DateTimeInputProps {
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

export function DateTimeInput({
  label,
  placeholder = "DD/MM/AAAA HH:MM",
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
}: DateTimeInputProps) {
  const today = new Date();
  const parsed = parseISODateTime(value);
  const [isOpen, setIsOpen] = useState(false);
  const [mode, setMode] = useState<"days" | "months" | "years">("days");
  const [viewYear, setViewYear] = useState(parsed?.getFullYear() ?? today.getFullYear());
  const [viewMonth, setViewMonth] = useState(parsed?.getMonth() ?? today.getMonth());
  const [hour, setHour] = useState(parsed?.getHours() ?? 0);
  const [minute, setMinute] = useState(parsed?.getMinutes() ?? 0);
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

  useEffect(() => {
    const p = parseISODateTime(value);
    if (p) {
      setHour(p.getHours());
      setMinute(p.getMinutes());
    }
  }, [value]);

  const commit = (y: number, m: number, d: number, h: number, min: number) =>
    onChange?.(new Date(y, m, d, h, min, 0, 0).toISOString());

  const styles = getCalendarStyles(variant);
  const timeSelectCls = styles.isAdmin
    ? "bg-[#0a0a0a] border-2 border-white/10 text-white font-mono text-sm px-2 py-1 outline-none focus:border-brand-pink"
    : "bg-white border-2 border-black font-mono text-sm px-2 py-1 outline-none focus:border-brand-pink";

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
            onSelectDay={(day) => commit(viewYear, viewMonth, day, hour, minute)}
          />
          {mode === "days" && (
            <div className={clsx(styles.dividerCls, "flex items-center justify-center gap-2 mt-3")}>
              <Clock size={13} className={styles.isAdmin ? "text-gray-500" : "text-gray-400"} />
              <select
                value={hour}
                onChange={(e) => {
                  const h = parseInt(e.target.value, 10);
                  setHour(h);
                  if (parsed) commit(parsed.getFullYear(), parsed.getMonth(), parsed.getDate(), h, minute);
                }}
                className={timeSelectCls}
              >
                {Array.from({ length: 24 }, (_, i) => <option key={i} value={i}>{String(i).padStart(2, "0")}</option>)}
              </select>
              <span className={styles.isAdmin ? "text-white font-bold" : "font-bold"}>:</span>
              <select
                value={minute}
                onChange={(e) => {
                  const m = parseInt(e.target.value, 10);
                  setMinute(m);
                  if (parsed) commit(parsed.getFullYear(), parsed.getMonth(), parsed.getDate(), hour, m);
                }}
                className={timeSelectCls}
              >
                {Array.from({ length: 60 }, (_, i) => <option key={i} value={i}>{String(i).padStart(2, "0")}</option>)}
              </select>
            </div>
          )}
        </div>
      )}
      <InputError message={error} variant={variant} />
    </div>
  );
}
