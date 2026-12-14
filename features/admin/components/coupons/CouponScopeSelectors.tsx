/**
 * Seletores múltiplos de produtos e categorias elegíveis no formulário de cupons.
 */
"use client";

import { useMemo, useState } from "react";
import { Search, X } from "lucide-react";
import { CouponFieldError } from "@features/admin/components/coupons/CouponFormPrimitives";
import type {
  CategoryOption,
  ProductOption,
} from "@features/admin/schemas/couponFormClient.schema";

export function MultiSelectProducts({
  selected,
  onChange,
  products,
  error,
}: {
  selected: string[];
  onChange: (ids: string[]) => void;
  products: ProductOption[];
  error?: string;
}) {
  const [search, setSearch] = useState("");
  const filtered = useMemo(() => {
    if (!search.trim()) return products;
    const q = search.toLowerCase();
    return products.filter(
      (p) => p.name.toLowerCase().includes(q) || (p.code?.toLowerCase().includes(q) ?? false),
    );
  }, [products, search]);

  function toggle(id: string) {
    onChange(selected.includes(id) ? selected.filter((s) => s !== id) : [...selected, id]);
  }

  return (
    <div className={`border ${error ? "border-red-500/40" : "border-white/8"}`}>
      <div className="border-b border-white/5 p-2">
        <div className="relative">
          <Search size={13} className="absolute top-1/2 left-3 -translate-y-1/2 text-white/25" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar produto..."
            className="w-full bg-transparent py-1.5 pr-8 pl-8 font-mono text-[12px] text-white outline-none placeholder:text-white/20"
          />
          {search && (
            <button
              type="button"
              onClick={() => setSearch("")}
              className="absolute top-1/2 right-3 -translate-y-1/2 text-white/20 hover:text-white/50"
            >
              <X size={13} />
            </button>
          )}
        </div>
      </div>
      <div className="max-h-48 overflow-y-auto">
        {filtered.length === 0 ? (
          <p className="p-4 text-center font-mono text-[11px] text-white/20">{"// Nenhum produto"}</p>
        ) : (
          filtered.map((p) => {
            const isSel = selected.includes(p.id);
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => toggle(p.id)}
                className={`w-full flex items-center gap-3 px-4 py-2.5 text-left transition-all border-b border-white/3 last:border-b-0 ${
                  isSel ? "bg-brand-pink/6" : "hover:bg-white/2"
                }`}
              >
                <span
                  className={`shrink-0 w-3 h-3 border transition-all ${
                    isSel ? "border-brand-pink bg-brand-pink" : "border-white/15"
                  }`}
                />
                <span className={`font-poppins text-[13px] flex-1 min-w-0 truncate ${isSel ? "text-white" : "text-white/50"}`}>
                  {p.name}
                </span>
                {p.code && (
                  <span className="shrink-0 font-mono text-[10px] text-white/25">{p.code}</span>
                )}
              </button>
            );
          })
        )}
      </div>
      {selected.length > 0 && (
        <div className="border-t border-white/5 bg-white/1 p-2">
          <p className="font-mono text-[10px] tracking-wider text-brand-pink/60 uppercase">
            {`// ${selected.length} produto${selected.length !== 1 ? "s" : ""} selecionado${selected.length !== 1 ? "s" : ""}`}
          </p>
        </div>
      )}
      <CouponFieldError message={error} />
    </div>
  );
}

export function MultiSelectCategories({
  selected,
  onChange,
  categories,
  error,
}: {
  selected: string[];
  onChange: (slugs: string[]) => void;
  categories: CategoryOption[];
  error?: string;
}) {
  function toggle(slug: string) {
    onChange(selected.includes(slug) ? selected.filter((s) => s !== slug) : [...selected, slug]);
  }

  return (
    <div className={`border ${error ? "border-red-500/40" : "border-white/8"}`}>
      <div className="max-h-48 overflow-y-auto">
        {categories.length === 0 ? (
          <p className="p-4 text-center font-mono text-[11px] text-white/20">{"// Nenhuma categoria"}</p>
        ) : (
          categories.map((cat) => {
            const isSel = selected.includes(cat.slug);
            return (
              <button
                key={cat.slug}
                type="button"
                onClick={() => toggle(cat.slug)}
                className={`w-full flex items-center gap-3 px-4 py-2.5 text-left transition-all border-b border-white/3 last:border-b-0 ${
                  isSel ? "bg-brand-pink/6" : "hover:bg-white/2"
                }`}
              >
                <span
                  className={`shrink-0 w-3 h-3 border transition-all ${
                    isSel ? "border-brand-pink bg-brand-pink" : "border-white/15"
                  }`}
                />
                <span className={`font-poppins text-[13px] flex-1 min-w-0 truncate ${isSel ? "text-white" : "text-white/50"}`}>
                  {cat.name_pt}
                </span>
                <span className="shrink-0 font-mono text-[10px] text-white/20">
                  {`// ${cat.slug}`}
                </span>
              </button>
            );
          })
        )}
      </div>
      {selected.length > 0 && (
        <div className="border-t border-white/5 bg-white/1 p-2">
          <p className="font-mono text-[10px] tracking-wider text-brand-pink/60 uppercase">
            {`// ${selected.length} categoria${selected.length !== 1 ? "s" : ""} selecionada${selected.length !== 1 ? "s" : ""}`}
          </p>
        </div>
      )}
      <CouponFieldError message={error} />
    </div>
  );
}
