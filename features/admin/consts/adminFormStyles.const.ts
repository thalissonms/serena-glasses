/**
 * Constants: adminFormStyles — classes Tailwind compartilhadas entre formulários escuros do admin.
 *
 * Centraliza tokens visuais de inputs, labels, erros e painéis sem duplicação entre schemas.
 *
 * Usado em: bannerFormClient.schema, storyFormClient.schema, SettingsShared.
 */

export const ADMIN_DARK_INPUT_CLS =
  "w-full bg-[#050505] border-2 border-brand-pink/20 focus:border-brand-pink text-white font-mono text-base px-3 py-2 outline-none transition-colors placeholder:text-white/20";

export const ADMIN_DARK_LABEL_CLS =
  "block font-mono text-[12px] uppercase tracking-widest text-white/40 mb-1.5";

export const ADMIN_DARK_ERROR_CLS = "font-mono text-[12px] text-brand-pink mt-1";

export const ADMIN_DARK_PANEL_CLS = "border-2 border-white/10 bg-[#0a0a0a] p-5 space-y-4";

export const ADMIN_DARK_PANEL_TITLE_CLS =
  "font-mono text-[12px] uppercase tracking-[0.3em] text-brand-pink/50 border-b border-white/5 pb-2 mb-1";

export const SETTINGS_LABEL_CLS =
  "block font-mono text-[11px] uppercase tracking-[0.2em] text-white/40 mb-1.5";

export const SETTINGS_INPUT_CLS =
  "w-full bg-[#0a0a0a] border border-brand-pink/20 px-3 py-2.5 font-mono text-[13px] text-white placeholder:text-white/20 outline-none focus:border-brand-pink transition-colors";

export const SETTINGS_ERROR_CLS = "font-mono text-[11px] text-red-400 mt-1";

export const SETTINGS_HELPER_CLS = "font-mono text-[10px] text-white/25 mt-1";
