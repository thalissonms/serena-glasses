/**
 * Component: SiteHighlightEditView — edição de posição e uploads claro/escuro do highlight.
 */
"use client";

import Image from "next/image";
import { AlertCircle, ImageIcon, Moon, Sun, Trash2 } from "lucide-react";
import { AdminUploadBox } from "@features/admin/components/primitives/AdminUploadBox";

interface Props {
  selectedPosition: number;
  sectionTitles: string[];
  previewLight: string | null;
  previewDark: string | null;
  progressLight: number | null;
  progressDark: number | null;
  onPositionChange: (pos: number) => void;
  onClearTheme: (theme: "light" | "dark") => void;
  onUpload: (files: FileList, theme: "light" | "dark") => void;
}

function ThemeUploadColumn({
  theme,
  previewUrl,
  progress,
  onClear,
  onUpload,
}: {
  theme: "light" | "dark";
  previewUrl: string | null;
  progress: number | null;
  onClear: () => void;
  onUpload: (files: FileList) => void;
}) {
  const isLight = theme === "light";

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2 font-mono text-base tracking-widest text-white/60 uppercase">
        {isLight ? <Sun size={17} className="text-brand-pink" /> : <Moon size={17} className="text-brand-pink" />}
        {isLight ? "Versão Claro" : "Versão Escuro"}
      </div>
      {previewUrl ? (
        <div className="relative border-2 border-white/10 group bg-white/5">
          <Image src={previewUrl} alt={`${theme} Highlight`} width={1920} height={1080} className="w-full h-auto" unoptimized />
          <button
            type="button"
            onClick={onClear}
            className="absolute top-2 right-2 bg-black/60 p-2 text-white/60 hover:text-brand-pink transition-colors backdrop-blur-sm"
          >
            <Trash2 size={19} />
          </button>
        </div>
      ) : (
        <AdminUploadBox
          title={isLight ? "Enviar Highlight Claro" : "Enviar Highlight Escuro"}
          subtitle="PNG, JPG, WEBP (Ideal: 1920x520)"
          icon={<ImageIcon size={24} />}
          accept="image/*"
          isUploading={progress !== null}
          progress={progress}
          onFilesSelect={onUpload}
          themeColor={isLight ? "cyan" : "pink"}
        />
      )}
      <p className="font-mono text-[11px] text-brand-pink/50 uppercase tracking-widest mt-2 flex items-center gap-1.5">
        <AlertCircle size={13} />
        Resolução Recomendada: 1920x520
      </p>
    </div>
  );
}

export function SiteHighlightEditView({
  selectedPosition,
  sectionTitles,
  previewLight,
  previewDark,
  progressLight,
  progressDark,
  onPositionChange,
  onClearTheme,
  onUpload,
}: Props) {
  return (
    <div className="space-y-6 p-6 border-2 border-dashed border-brand-pink/30 bg-[#050505]">
      <div className="space-y-2">
        <label className="font-poppins text-[10px] font-bold uppercase tracking-widest text-gray-400 block">
          Posição na Home
        </label>
        <select
          value={selectedPosition}
          onChange={(e) => onPositionChange(Number(e.target.value))}
          className="w-full max-w-md bg-[#1a1a1a] border-2 border-white/10 text-white font-inter text-sm px-3 py-2 outline-none focus:border-brand-pink transition-colors"
        >
          <option value={0}>Antes de todas as seções</option>
          {sectionTitles.map((title, i) => (
            <option key={i} value={i + 1}>
              Após {title}
            </option>
          ))}
        </select>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <ThemeUploadColumn
          theme="light"
          previewUrl={previewLight}
          progress={progressLight}
          onClear={() => onClearTheme("light")}
          onUpload={(files) => onUpload(files, "light")}
        />
        <ThemeUploadColumn
          theme="dark"
          previewUrl={previewDark}
          progress={progressDark}
          onClear={() => onClearTheme("dark")}
          onUpload={(files) => onUpload(files, "dark")}
        />
      </div>
    </div>
  );
}
