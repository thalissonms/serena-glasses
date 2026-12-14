/**
 * Component: EmailsClient — catálogo de templates transacionais de email com modal de preview.
 */
"use client";

import { useState } from "react";
import { Code2, Eye, Lock, Mail } from "lucide-react";
import { EmailPreviewModal } from "@features/admin/components/emails/EmailPreviewModal";
import { DevBadge } from "@features/admin/components/motifs/DevBadge";
import {
  EMAIL_TEMPLATES_LIST,
  type EmailTemplateDescriptor,
} from "@features/admin/consts/emailTemplatesMock.const";

export function EmailsClient() {
  const [preview, setPreview] = useState<EmailTemplateDescriptor | null>(null);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-2">
        <DevBadge />
        <div className="flex items-center gap-3">
          <Mail size={18} className="text-brand-pink" />
          <h1 className="font-shrikhand text-2xl text-white tracking-wide">Templates de E-mail</h1>
        </div>
        <p className="font-mono text-[11px] uppercase tracking-[0.3em] text-white/25">
          {EMAIL_TEMPLATES_LIST.length} templates transacionais · via Resend · editor visual em breve
        </p>
      </div>

      <div className="border border-[#FFD700]/20 bg-[#FFD700]/4 p-4 flex items-start gap-3">
        <Lock size={17} className="text-[#FFD700]/60 shrink-0 mt-0.5" />
        <div className="space-y-1">
          <p className="font-mono text-[12px] text-[#FFD700]/70 uppercase tracking-wider">Editor Visual — Em breve</p>
          <p className="font-mono text-[11px] text-white/30 leading-relaxed max-w-xl">
            Templates gerados via funções TypeScript em{" "}
            <span className="text-brand-pink/50">features/emails/templates/orderTemplates.ts</span>{" "}
            e enviados via Resend. O editor visual permitirá customizar HTML/CSS sem necessidade de deploy.
          </p>
        </div>
      </div>

      <div className="space-y-3">
        {EMAIL_TEMPLATES_LIST.map((tpl) => (
          <div key={tpl.key} className="border border-white/8 bg-[#0a0a0a] hover:border-white/14 transition-colors">
            <div className="flex items-start justify-between p-4 gap-4">
              <div className="flex items-start gap-3 min-w-0">
                <div className="w-8 h-8 border border-brand-pink/20 bg-brand-pink/5 flex items-center justify-center shrink-0 mt-0.5">
                  <Mail size={17} className="text-brand-pink/60" />
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-2 mb-1 flex-wrap">
                    <p className="font-mono text-[14px] text-white font-bold tracking-wide">{tpl.name}</p>
                    <span className="px-2 py-0.5 font-mono text-[9px] uppercase tracking-widest border border-brand-pink/20 text-brand-pink/60 bg-brand-pink/3">{tpl.key}</span>
                  </div>
                  <p className="font-mono text-[11px] text-white/25 uppercase tracking-wider mb-1.5">Trigger: {tpl.trigger}</p>
                  <p className="font-mono text-[12px] text-white/40 leading-relaxed">{tpl.description}</p>
                  <div className="mt-2 flex items-center gap-2">
                    <span className="font-mono text-[9px] text-white/15 uppercase tracking-wider">Subject:</span>
                    <span className="font-mono text-[10px] text-white/25 italic">{tpl.subject}</span>
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => setPreview(tpl)}
                  className="flex items-center gap-1.5 px-3 py-1.5 font-mono text-[11px] uppercase tracking-widest border border-brand-pink/20 text-brand-pink/60 hover:border-brand-pink/40 hover:text-brand-pink/80 transition-colors"
                >
                  <Eye size={14} />Preview
                </button>
                <button
                  type="button"
                  disabled
                  className="flex items-center gap-1.5 px-3 py-1.5 font-mono text-[11px] uppercase tracking-widest border border-white/5 text-white/15 cursor-not-allowed"
                >
                  <Code2 size={14} />Editar
                </button>
              </div>
            </div>
            <div className="border-t border-white/5 px-4 py-2 flex items-center gap-2 bg-white/1">
              <span className="font-mono text-[9px] uppercase tracking-[0.3em] text-white/12">Função:</span>
              <code className="font-mono text-[10px] text-brand-pink/30">{tpl.fn}()</code>
            </div>
          </div>
        ))}
      </div>

      <EmailPreviewModal preview={preview} onClose={() => setPreview(null)} />
    </div>
  );
}
