/**
 * Component: CalendarGrid — seletor compartilhado de dias, meses e anos para DateInput e DateTimeInput.
 */
"use client";

import clsx from "clsx";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { InputVariant } from "@shared/components/forms/inputs/_shared";

export const CALENDAR_MONTHS = [
  "Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho",
  "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro",
];
export const CALENDAR_WEEKDAYS = ["D", "S", "T", "Q", "Q", "S", "S"];

function buildDayCells(year: number, month: number): (number | null)[] {
  const firstWeekday = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const cells: (number | null)[] = Array(firstWeekday).fill(null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(d);
  return cells;
}

export function getCalendarStyles(variant: InputVariant) {
  const isAdmin = variant === "admin";
  return {
    isAdmin,
    popupCls: isAdmin
      ? "absolute z-50 bg-[#1a1a1a] border-2 border-brand-pink/40 shadow-[0_8px_32px_rgba(255,0,182,0.2)] w-72 p-4"
      : "absolute z-50 bg-white border-4 border-black shadow-[6px_6px_0_#FF00B6] w-72 p-4",
    dividerCls: isAdmin ? "mt-3 pt-2 border-t border-white/10" : "mt-3 pt-2 border-t-2 border-black",
    headerTextCls: isAdmin
      ? "font-poppins font-black text-xs uppercase tracking-wider text-white"
      : "font-poppins font-black text-xs uppercase tracking-wider",
    cellSelectedCls: isAdmin
      ? "bg-brand-pink text-white border-brand-pink shadow-[2px_2px_0_rgba(0,0,0,0.5)]"
      : "bg-brand-pink text-white border-black shadow-[2px_2px_0_#000]",
    cellHoverCls: isAdmin
      ? "border-transparent hover:bg-brand-pink/20 hover:text-brand-pink"
      : "border-transparent hover:bg-brand-pink/10 hover:text-brand-pink",
    navBtnCls: isAdmin
      ? "p-1 border-2 border-white/20 text-white hover:bg-brand-pink hover:text-white hover:border-brand-pink transition-all"
      : "p-1 border-2 border-black hover:bg-brand-pink hover:text-white hover:border-brand-pink transition-all",
  };
}

interface CalendarGridProps {
  mode: "days" | "months" | "years";
  viewYear: number;
  viewMonth: number;
  minYear: number;
  maxYear: number;
  selectedDate: Date | null;
  variant: InputVariant;
  onModeChange: (m: "days" | "months" | "years") => void;
  onYearChange: (y: number) => void;
  onMonthChange: (m: number) => void;
  onSelectDay: (day: number) => void;
}

export function CalendarGrid({
  mode,
  viewYear,
  viewMonth,
  minYear,
  maxYear,
  selectedDate,
  variant,
  onModeChange,
  onYearChange,
  onMonthChange,
  onSelectDay,
}: CalendarGridProps) {
  const styles = getCalendarStyles(variant);
  const today = new Date();
  const cells = buildDayCells(viewYear, viewMonth);
  const years = Array.from({ length: maxYear - minYear + 1 }, (_, i) => maxYear - i);

  const isSelected = (d: number) =>
    Boolean(selectedDate && selectedDate.getFullYear() === viewYear && selectedDate.getMonth() === viewMonth && selectedDate.getDate() === d);
  const isToday = (d: number) =>
    today.getFullYear() === viewYear && today.getMonth() === viewMonth && today.getDate() === d;

  const prevMonth = () => {
    if (viewMonth === 0) { onMonthChange(11); onYearChange(viewYear - 1); }
    else onMonthChange(viewMonth - 1);
  };
  const nextMonth = () => {
    if (viewMonth === 11) { onMonthChange(0); onYearChange(viewYear + 1); }
    else onMonthChange(viewMonth + 1);
  };

  if (mode === "years") {
    return (
      <>
        <div className="flex items-center justify-between mb-3">
          <button type="button" onClick={() => onModeChange("months")} className={clsx(styles.headerTextCls, "hover:text-brand-pink transition-colors")}>←</button>
          <span className={styles.headerTextCls}>Selecione o ano</span>
          <div className="w-14" />
        </div>
        <div className="grid grid-cols-4 gap-1 max-h-52 overflow-y-auto">
          {years.map((y) => (
            <button
              key={y}
              type="button"
              onClick={() => { onYearChange(y); onModeChange("months"); }}
              className={clsx("py-1.5 text-xs font-poppins font-semibold border-2 transition-all", styles.isAdmin && "text-white", y === viewYear ? styles.cellSelectedCls : styles.cellHoverCls)}
            >
              {y}
            </button>
          ))}
        </div>
      </>
    );
  }

  if (mode === "months") {
    return (
      <>
        <div className="flex items-center justify-between mb-3">
          <button type="button" onClick={() => onModeChange("years")} className={clsx(styles.headerTextCls, "hover:text-brand-pink transition-colors")}>← {viewYear}</button>
          <span className={styles.headerTextCls}>Mês</span>
          <div className="w-14" />
        </div>
        <div className="grid grid-cols-3 gap-2">
          {CALENDAR_MONTHS.map((m, i) => (
            <button
              key={m}
              type="button"
              onClick={() => { onMonthChange(i); onModeChange("days"); }}
              className={clsx("py-2 text-xs font-poppins font-semibold border-2 transition-all", styles.isAdmin && "text-white", i === viewMonth ? styles.cellSelectedCls : styles.cellHoverCls)}
            >
              {m.slice(0, 3)}
            </button>
          ))}
        </div>
      </>
    );
  }

  return (
    <>
      <div className="flex items-center justify-between mb-3">
        <button type="button" onClick={prevMonth} className={styles.navBtnCls}><ChevronLeft size={14} /></button>
        <div className="flex gap-2">
          <button type="button" onClick={() => onModeChange("months")} className={clsx(styles.headerTextCls, "hover:text-brand-pink transition-colors")}>{CALENDAR_MONTHS[viewMonth].slice(0, 3)}</button>
          <button type="button" onClick={() => onModeChange("years")} className={clsx(styles.headerTextCls, "hover:text-brand-pink transition-colors")}>{viewYear}</button>
        </div>
        <button type="button" onClick={nextMonth} className={styles.navBtnCls}><ChevronRight size={14} /></button>
      </div>
      <div className="grid grid-cols-7 mb-1">
        {CALENDAR_WEEKDAYS.map((d, i) => (
          <div key={i} className={clsx("text-center font-poppins font-black text-[10px] py-1", styles.isAdmin ? "text-gray-500" : "text-gray-400")}>{d}</div>
        ))}
      </div>
      <div className="grid grid-cols-7 gap-px">
        {cells.map((day, i) => (
          <button
            key={i}
            type="button"
            disabled={!day}
            onClick={() => day && onSelectDay(day)}
            className={clsx(
              "h-8 w-full font-poppins text-xs font-semibold border-2 transition-all",
              styles.isAdmin && day && !isSelected(day) && "text-white",
              !day && "invisible",
              day && isSelected(day) && styles.cellSelectedCls,
              day && !isSelected(day) && isToday(day) && "border-brand-pink text-brand-pink",
              day && !isSelected(day) && !isToday(day) && styles.cellHoverCls,
            )}
          >
            {day}
          </button>
        ))}
      </div>
    </>
  );
}
