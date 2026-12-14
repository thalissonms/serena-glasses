/**
 * Helpers: productsListColumns — definição das colunas da tabela administrativa de produtos.
 */
"use client";

import Image from "next/image";
import { clsx } from "clsx";
import { Package } from "lucide-react";
import type { TableColumn } from "@features/admin/components/primitives/Table";
import {
  ProductActiveToggleCell,
  ProductFlagsCell,
  ProductRowActionsCell,
} from "@features/admin/components/products/ProductsTableCells";
import type { ProductType } from "@features/admin/types/product/products.types";
import { formatPrice } from "@features/products/utils/formatPrice";

interface ColumnOptions {
  pendingToggles: Set<string>;
  confirmDelete: string | null;
  onActiveToggle: (product: ProductType) => void;
  onConfirmDelete: (id: string | null) => void;
  onDelete: (id: string) => void;
}

export function getProductsTableColumns({
  pendingToggles,
  confirmDelete,
  onActiveToggle,
  onConfirmDelete,
  onDelete,
}: ColumnOptions): TableColumn<ProductType>[] {
  return [
    {
      key: "thumbnail",
      label: "",
      render: (p) => (
        <div className="w-10 h-10 relative shrink-0 bg-[#0a0a0a] border border-white/8 overflow-hidden">
          {p.product_images?.[0] ? (
            <Image src={p.product_images[0].url} alt={p.product_images[0].alt ?? p.name} fill className="object-cover" sizes="40px" />
          ) : (
            <div className="w-full h-full flex items-center justify-center"><Package size={17} className="text-white/15" /></div>
          )}
        </div>
      ),
    },
    {
      key: "name",
      label: "Produto",
      sortable: true,
      render: (p) => (
        <div className="flex flex-col gap-0.5 min-w-0">
          <span className="font-mono text-[13px] text-white/85 leading-snug truncate">{p.name}</span>
          {p.code && <span className="font-mono text-[10px] text-brand-pink/60 tracking-widest">{"// "}{p.code}</span>}
        </div>
      ),
    },
    {
      key: "category",
      label: "Categoria",
      render: (p) => <span className="font-mono text-[12px] text-white/40">{"// "}{p.category?.name_pt ?? "—"}</span>,
    },
    {
      key: "price",
      label: "Preço",
      sortable: true,
      align: "right",
      render: (p) => <span className="font-jocham text-[14px] text-white/80">{formatPrice(p.price)}</span>,
    },
    {
      key: "stock",
      label: "Estoque",
      sortable: true,
      align: "center",
      render: (p) => {
        const available = p.product_variants.reduce((s, v) => s + v.stock.available, 0);
        return (
          <span className={clsx("font-mono text-[13px] font-bold tabular-nums", available === 0 ? "text-red-400" : available <= 5 ? "text-yellow-400" : "text-brand-pink")}>
            {available}
          </span>
        );
      },
    },
    {
      key: "variants",
      label: "Vars",
      align: "center",
      render: (p) => <span className="font-mono text-[12px] text-white/30">{"// "}{p.product_variants.length}</span>,
    },
    {
      key: "flags",
      label: "Flags",
      render: (p) => <ProductFlagsCell product={p} />,
    },
    {
      key: "active",
      label: "Ativo",
      align: "center",
      render: (p) => (
        <ProductActiveToggleCell product={p} isPending={pendingToggles.has(p.id)} onToggle={onActiveToggle} />
      ),
    },
    {
      key: "actions",
      label: "",
      align: "center",
      render: (p) => (
        <ProductRowActionsCell
          product={p}
          confirmDelete={confirmDelete}
          onConfirmDelete={onConfirmDelete}
          onDelete={onDelete}
        />
      ),
    },
  ];
}
