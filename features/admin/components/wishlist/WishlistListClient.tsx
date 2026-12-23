"use client";
/**
 * Component: WishlistListClient — ranking read-only de produtos mais favoritados no admin.
 *
 * Permite buscar e ordenar por quantidade de favoritos ou última adição com links
 * diretos para /admin/products/[product_id].
 *
 * Usado em: src/app/admin/(app)/wishlist/page.tsx.
 */
import { useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowDown, ArrowUp, ArrowUpDown, Heart, Search } from "lucide-react";
import { AsciiEmpty } from "@features/admin/components/motifs/AsciiEmpty";
import { PageHeader } from "@features/admin/components/primitives/PageHeader";
import { fmtDate } from "@features/admin/utils/formatDate";

export interface WishlistRow {
  product_id: string;
  product_name: string;
  product_thumb: string | null;
  total_favorites: number;
  last_added: string | null;
}

interface Props {
  items: WishlistRow[];
}

type SortKey = "total_favorites" | "last_added";

export function WishlistListClient({ items }: Props) {
  const [q, setQ] = useState("");
  const [sortKey, setSortKey] = useState<SortKey>("total_favorites");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("desc");

  const filtered = useMemo(() => {
    const lower = q.trim().toLowerCase();
    const src = lower
      ? items.filter((i) => i.product_name.toLowerCase().includes(lower))
      : items;

    return [...src].sort((a, b) => {
      if (sortKey === "total_favorites") {
        const cmp = a.total_favorites - b.total_favorites;
        return sortDir === "desc" ? -cmp : cmp;
      }
      const cmp = (a.last_added ?? "").localeCompare(b.last_added ?? "");
      return sortDir === "desc" ? -cmp : cmp;
    });
  }, [items, q, sortKey, sortDir]);

  function handleSort(key: SortKey) {
    if (key === sortKey) setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    else {
      setSortKey(key);
      setSortDir("desc");
    }
  }

  function SortChevron({ k }: { k: SortKey }) {
    if (k !== sortKey) return <ArrowUpDown size={12} className="text-white/20" />;
    return sortDir === "desc" ? (
      <ArrowDown size={12} className="text-brand-pink" />
    ) : (
      <ArrowUp size={12} className="text-brand-pink" />
    );
  }

  const totalFavs = items.reduce((s, i) => s + i.total_favorites, 0);
  const mostFaved = items[0];

  return (
    <div className="space-y-6">
      <PageHeader
        icon={Heart}
        title="Wishlists"
        subtitle={`${items.length} produto${items.length !== 1 ? "s" : ""} favoritado${items.length !== 1 ? "s" : ""} · somente leitura`}
      />

      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        <div className="border border-white/5 bg-[#0a0a0a] px-5 py-4 shadow-[inset_1px_1px_0_rgba(255,255,255,0.03)]">
          <p className="font-mono text-[10px] uppercase tracking-[0.3em] text-white/25 mb-1">
            {"// Produtos Favoritados"}
          </p>
          <p className="font-mono text-base text-white/80 truncate">{items.length}</p>
        </div>
        <div className="border border-white/5 bg-[#0a0a0a] px-5 py-4 shadow-[inset_1px_1px_0_rgba(255,255,255,0.03)]">
          <p className="font-mono text-[10px] uppercase tracking-[0.3em] text-white/25 mb-1">
            {"// Total Favoritamentos"}
          </p>
          <p className="font-mono text-base text-white/80 truncate">{totalFavs}</p>
        </div>
        <div className="border border-white/5 bg-[#0a0a0a] px-5 py-4 shadow-[inset_1px_1px_0_rgba(255,255,255,0.03)]">
          <p className="font-mono text-[10px] uppercase tracking-[0.3em] text-white/25 mb-1">
            {"// Mais Favoritado"}
          </p>
          {mostFaved ? (
            <Link
              href={`/admin/products/${mostFaved.product_id}`}
              className="font-mono text-base text-white/80 hover:text-brand-pink transition-colors truncate block underline-offset-4 hover:underline"
            >
              {mostFaved.product_name}
            </Link>
          ) : (
            <p className="font-mono text-base text-white/80 truncate">—</p>
          )}
        </div>
      </div>

      <div className="relative max-w-sm">
        <Search
          size={16}
          className="absolute left-3 top-1/2 -translate-y-1/2 text-white/25 pointer-events-none"
        />
        <input
          type="text"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="BUSCAR POR PRODUTO..."
          className="w-full pl-9 pr-4 py-2.5 bg-[#0a0a0a] border border-white/8 font-mono text-[13px] text-white/70 placeholder:text-white/20 focus:outline-none focus:border-brand-pink/40 transition-all"
        />
      </div>

      <div className="border border-white/5 overflow-x-auto">
        <table className="w-full border-collapse">
          <thead>
            <tr className="bg-[#0a0a0a] shadow-[inset_1px_1px_0_rgba(255,255,255,0.05)]">
              {[
                { label: "PRODUTO" },
                { label: "FAVORITOS", sortKey: "total_favorites" as SortKey },
                { label: "ÚLTIMA ADIÇÃO", sortKey: "last_added" as SortKey },
              ].map((col) => (
                <th
                  key={col.label}
                  onClick={col.sortKey ? () => handleSort(col.sortKey!) : undefined}
                  className={`px-4 py-3 font-mono text-[10px] uppercase tracking-[0.25em] text-white/25 font-normal border-b border-white/5 text-left ${
                    col.sortKey ? "cursor-pointer hover:text-white/50 select-none" : ""
                  }`}
                >
                  <span className="inline-flex items-center gap-1">
                    {col.label}
                    {col.sortKey && <SortChevron k={col.sortKey} />}
                  </span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={3}>
                  <AsciiEmpty message="Nenhum produto favoritado" />
                </td>
              </tr>
            ) : (
              filtered.map((row) => (
                <tr
                  key={row.product_id}
                  className="border-b border-white/3 bg-[#0a0a0a] transition-colors hover:bg-brand-pink/4"
                >
                  <td className="px-4 py-3">
                    <Link
                      href={`/admin/products/${row.product_id}`}
                      className="flex items-center gap-3 group w-fit"
                    >
                      <div className="relative w-9 h-9 shrink-0 border border-white/5 bg-[#050505] overflow-hidden">
                        {row.product_thumb ? (
                          <Image
                            src={row.product_thumb}
                            alt={row.product_name}
                            fill
                            sizes="36px"
                            className="object-cover"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center">
                            <span className="font-mono text-[9px] text-white/15">IMG</span>
                          </div>
                        )}
                      </div>
                      <span className="font-mono text-[13px] text-white/70 group-hover:text-brand-pink transition-colors underline-offset-4 group-hover:underline">
                        {row.product_name}
                      </span>
                    </Link>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <Heart size={14} className="text-brand-pink/50 fill-[var(--brand-pink)]/30" />
                      <span className="font-mono text-[15px] text-brand-pink">
                        {row.total_favorites}
                      </span>
                    </div>
                  </td>
                  <td className="px-4 py-3 font-mono text-[12px] text-white/30">
                    {`// ${fmtDate(row.last_added)}`}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <p className="font-mono text-[10px] text-white/15 text-center uppercase tracking-[0.3em]">
        {`// ${filtered.length} / ${items.length} produtos — somente leitura`}
      </p>
    </div>
  );
}
