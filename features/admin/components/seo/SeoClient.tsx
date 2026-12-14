/**
 * Component: SeoClient — visualização de Sitemap, Robots.txt e Redirects no painel admin.
 */
"use client";

import { useState } from "react";
import { ArrowRight, FileText, GitBranch, Search } from "lucide-react";
import { DevBadge } from "@features/admin/components/motifs/DevBadge";
import {
  SeoRedirectsTab,
  SeoRobotsTab,
  SeoSitemapTab,
} from "@features/admin/components/seo/SeoTabsContent";

type Tab = "sitemap" | "robots" | "redirects";

const SEO_TABS = [
  { key: "sitemap", label: "Sitemap", icon: GitBranch },
  { key: "robots", label: "Robots.txt", icon: FileText },
  { key: "redirects", label: "Redirects", icon: ArrowRight },
] as const;

export function SeoClient() {
  const [tab, setTab] = useState<Tab>("sitemap");

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-2">
        <DevBadge />
        <div className="flex items-center gap-3">
          <Search size={18} className="text-brand-pink" />
          <h1 className="font-shrikhand text-2xl text-white tracking-wide">SEO & Redirects</h1>
        </div>
        <p className="font-mono text-[11px] uppercase tracking-[0.3em] text-white/25">
          {"// Sitemap, robots.txt e gerenciamento de redirects"}
        </p>
      </div>

      <div className="flex border-b border-white/5 gap-1">
        {SEO_TABS.map(({ key, label, icon: Icon }) => (
          <button
            key={key}
            type="button"
            onClick={() => setTab(key)}
            className={`flex items-center gap-2 px-4 py-2.5 font-mono text-[12px] uppercase tracking-widest transition-colors border-b-2 -mb-px ${
              tab === key ? "text-brand-pink border-brand-pink" : "text-white/25 border-transparent hover:text-white/40"
            }`}
          >
            <Icon size={15} />
            {label}
          </button>
        ))}
      </div>

      {tab === "sitemap" && <SeoSitemapTab />}
      {tab === "robots" && <SeoRobotsTab />}
      {tab === "redirects" && <SeoRedirectsTab />}
    </div>
  );
}
