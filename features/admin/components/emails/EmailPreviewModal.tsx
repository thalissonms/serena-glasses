/**
 * Component: EmailPreviewModal — modal de visualização simulada de template transacional.
 */
"use client";

import { X } from "lucide-react";
import {
  type EmailTemplateDescriptor,
  MOCK_EMAIL_PREVIEW_HTML,
} from "@features/admin/consts/emailTemplatesMock.const";

export function EmailPreviewModal({
  preview,
  onClose,
}: {
  preview: EmailTemplateDescriptor | null;
  onClose: () => void;
}) {
  if (!preview) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-6"
      onClick={onClose}
    >
      <div
        className="bg-[#050505] border border-brand-pink/30 w-full max-w-2xl max-h-[80vh] flex flex-col shadow-[inset_0_0_15px_rgba(255,0,182,0.05)] rounded-none"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 md:gap-0 p-4 border-b border-white/8 shrink-0">
          <div>
            <p className="font-mono text-[13px] text-white font-bold">{preview.name}</p>
            <p className="font-mono text-[10px] text-white/25 uppercase tracking-wider mt-0.5">
              Preview com dados demonstrativos
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-white/30 hover:text-white/70 border border-white/5 hover:border-white/15 transition-colors"
          >
            <X size={17} />
          </button>
        </div>
        <div className="flex-1 overflow-auto bg-white">
          <iframe
            srcDoc={MOCK_EMAIL_PREVIEW_HTML}
            title={`Preview: ${preview.name}`}
            className="w-full h-[480px] border-none"
            sandbox="allow-same-origin"
          />
        </div>
        <div className="border-t border-white/5 p-3 flex items-center gap-2 shrink-0">
          <span className="w-1.5 h-1.5 rounded-none bg-brand-pink animate-pulse" />
          <p className="font-mono text-[10px] text-white/20 uppercase tracking-wider">
            Template real usa dados reais do pedido · via {preview.fn}()
          </p>
        </div>
      </div>
    </div>
  );
}
