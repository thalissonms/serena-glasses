/**
 * Component: SiteHighlightPreview — preview claro/escuro com fallback, posição e exclusão do highlight.
 */
"use client";

import Image from "next/image";
import { Moon, Sun, Trash2 } from "lucide-react";
import type { SiteHighlightData } from "@features/admin/services/banner/siteHighlight.service";

interface Props {
  highlight: SiteHighlightData;
  sectionTitles: string[];
  selectedPosition: number;
  previewTheme: "light" | "dark";
  isPending: boolean;
  onToggleTheme: () => void;
  onPositionChange: (pos: number) => void;
  onDelete: () => void;
}

export function SiteHighlightPreview({
  highlight,
  sectionTitles,
  selectedPosition,
  previewTheme,
  isPending,
  onToggleTheme,
  onPositionChange,
  onDelete,
}: Props) {
  const hasBothThemes = Boolean(highlight.image_url_light && highlight.image_url_dark);
  const resolvedTheme: "light" | "dark" = hasBothThemes
    ? previewTheme
    : highlight.image_url_dark
      ? "dark"
      : "light";
  const previewImageUrl =
    resolvedTheme === "dark"
      ? highlight.image_url_dark || highlight.image_url_light
      : highlight.image_url_light || highlight.image_url_dark;

  return (
    <div className="space-y-6">
      <div className="isolate">
        <div className="-z-1 flex h-fit items-center justify-center overflow-hidden pt-2">
          {previewImageUrl ? (
            <Image
              src={previewImageUrl}
              alt="highlight preview"
              width={1920}
              height={1080}
              priority
              quality={100}
              className="drop-shadow-[4px_-4px_0px] drop-shadow-brand-purple dark:drop-shadow-brand-dark-surface-2"
              unoptimized
            />
          ) : null}
        </div>

        <div className="flex items-center justify-end gap-2 mt-1">
          {hasBothThemes ? (
            <button
              type="button"
              onClick={onToggleTheme}
              className="flex items-center gap-1.5 px-2 py-1 font-mono text-[11px] uppercase tracking-widest text-white/40 hover:text-brand-pink transition-colors"
            >
              {resolvedTheme === "light" ? <Sun size={14} /> : <Moon size={14} />}
              {resolvedTheme === "light" ? "Claro" : "Escuro"}
            </button>
          ) : (
            <span className="flex items-center gap-1.5 px-2 py-1 font-mono text-[11px] uppercase tracking-widest text-white/30">
              {resolvedTheme === "light" ? <Sun size={14} /> : <Moon size={14} />}
              {resolvedTheme === "light" ? "Somente claro" : "Somente escuro"}
            </span>
          )}
        </div>

        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 md:gap-0 border border-brand-pink/30 px-4 py-2.5 shadow-[inset_0_0_15px_rgba(255,0,182,0.05)] transition-colors duration-150 hover:bg-[#050505] bg-[#050505] rounded-none">
          <div className="flex flex-wrap items-center gap-3">
            <span className="inline-flex items-center gap-1.5 font-mono text-[12px] uppercase tracking-widest px-2 py-0.5 border border-brand-pink/30 text-brand-pink bg-brand-pink/5">
              <span className="w-1.5 h-1.5 rounded-none bg-brand-pink animate-pulse" />
              {"// ATIVO AGORA"}
            </span>
          </div>

          <div className="flex items-center gap-3">
            <select
              value={selectedPosition}
              onChange={(e) => onPositionChange(Number(e.target.value))}
              disabled={isPending}
              className="bg-[#1a1a1a] border border-white/10 text-white/60 font-mono text-[11px] uppercase tracking-widest px-2 py-1 outline-none focus:border-brand-pink transition-colors disabled:opacity-40"
            >
              <option value={0}>Antes de todas</option>
              {sectionTitles.map((title, i) => (
                <option key={i} value={i + 1}>
                  Após {title}
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={onDelete}
              disabled={isPending}
              className="p-1.5 text-white/25 transition-colors hover:text-brand-pink disabled:opacity-20"
              title="Deletar"
            >
              <Trash2 size={16} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
