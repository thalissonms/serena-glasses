/**
 * Component: ProductsTableCells — células de flags, toggle ativo e ações da tabela de produtos.
 */
"use client";

import Link from "next/link";
import { clsx } from "clsx";
import { Edit2, Trash2, X } from "lucide-react";
import {
  PRODUCT_FLAG_CONFIG,
  type ProductFlagKey,
} from "@features/admin/components/products/ProductsFilterBar";
import type { ProductType } from "@features/admin/types/product/products.types";

export function ProductFlagsCell({ product }: { product: ProductType }) {
  const flagValues: Record<ProductFlagKey, boolean> = {
    featured: product.featured,
    is_new: product.is_new,
    is_sale: product.is_sale,
    is_outlet: product.is_outlet,
  };
  const active = (Object.entries(PRODUCT_FLAG_CONFIG) as [ProductFlagKey, { label: string; color: string }][]).filter(
    ([key]) => flagValues[key],
  );

  return (
    <div className="flex gap-1 flex-wrap">
      {active.map(([key, cfg]) => (
        <span
          key={key}
          className="px-2 py-1 font-mono text-[10px] uppercase tracking-widest border-2"
          style={{
            color: cfg.color,
            borderColor: `${cfg.color}60`,
            backgroundColor: `${cfg.color}12`,
            boxShadow: `0 0 10px ${cfg.color}25`,
          }}
        >
          {cfg.label}
        </span>
      ))}
    </div>
  );
}

export function ProductActiveToggleCell({
  product,
  isPending,
  onToggle,
}: {
  product: ProductType;
  isPending: boolean;
  onToggle: (product: ProductType) => void;
}) {
  return (
    <button
      type="button"
      onClick={() => onToggle(product)}
      disabled={isPending}
      aria-label={product.active ? "Desativar produto" : "Ativar produto"}
      className={clsx(
        "relative w-9 h-5 shrink-0 border-2 transition-all duration-200 disabled:opacity-40 disabled:cursor-not-allowed",
        product.active ? "bg-brand-pink/20 border-brand-pink/50" : "bg-white/3 border-white/15",
      )}
    >
      <span
        className={clsx(
          "absolute top-0.5 h-3 w-3 transition-all duration-200",
          product.active ? "right-0.5 bg-brand-pink" : "left-0.5 bg-white/25",
        )}
        style={product.active ? { boxShadow: "0 0 6px var(--brand-pink)" } : undefined}
      />
    </button>
  );
}

export function ProductRowActionsCell({
  product,
  confirmDelete,
  onConfirmDelete,
  onDelete,
}: {
  product: ProductType;
  confirmDelete: string | null;
  onConfirmDelete: (id: string | null) => void;
  onDelete: (id: string) => void;
}) {
  return (
    <div className="flex items-center gap-1">
      <Link
        href={`/admin/products/${product.id}`}
        className="p-1.5 text-white/25 hover:text-brand-pink border border-transparent hover:border-brand-pink/20 hover:bg-brand-pink/8 transition-all duration-150"
      >
        <Edit2 size={14} />
      </Link>
      {confirmDelete === product.id ? (
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => onDelete(product.id)}
            className="px-2 py-1 font-mono text-[10px] uppercase text-red-400 border border-red-500/30 hover:bg-red-500/10 transition-colors"
          >
            {"// "}OK
          </button>
          <button
            type="button"
            onClick={() => onConfirmDelete(null)}
            className="p-1 text-white/20 hover:text-white/50 transition-colors"
          >
            <X size={13} />
          </button>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => onConfirmDelete(product.id)}
          className="p-1.5 text-white/25 hover:text-red-400 border border-transparent hover:border-red-500/20 hover:bg-red-500/8 transition-all duration-150"
        >
          <Trash2 size={14} />
        </button>
      )}
    </div>
  );
}
