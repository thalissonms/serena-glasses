/**
 * Component: ProductsListClient — listagem de produtos com filtros, ordenação e soft delete.
 */
"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { clsx } from "clsx";
import { Plus } from "lucide-react";
import { toast } from "sonner";
import { AsciiEmpty } from "@features/admin/components/motifs/AsciiEmpty";
import { Button } from "@features/admin/components/primitives/Button";
import { type SortState, Table } from "@features/admin/components/primitives/Table";
import {
  type ProductFlagKey,
  ProductsFilterBar,
} from "@features/admin/components/products/ProductsFilterBar";
import { getProductsTableColumns } from "@features/admin/components/products/productsListColumns";
import type { ProductType } from "@features/admin/types/product/products.types";
import type { CategoryRow } from "@features/categories/types/category.types";

interface Props {
  products: ProductType[];
  categories: CategoryRow[];
}

const PAGE_SIZE = 20;

export default function ProductsListClient({ products: initialProducts, categories }: Props) {
  const [products, setProducts] = useState(initialProducts);
  const [search, setSearch] = useState("");
  const [categoryId, setCategoryId] = useState("all");
  const [status, setStatus] = useState("all");
  const [activeFlags, setActiveFlags] = useState<ProductFlagKey[]>([]);
  const [sort, setSort] = useState<SortState>({ key: "name", direction: "asc" });
  const [page, setPage] = useState(1);
  const [pendingToggles, setPendingToggles] = useState<Set<string>>(new Set());
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null);

  function toggleFlag(flag: ProductFlagKey) {
    setActiveFlags((prev) => (prev.includes(flag) ? prev.filter((f) => f !== flag) : [...prev, flag]));
    setPage(1);
  }

  function handleSort(key: string) {
    setSort((prev) =>
      prev.key === key ? { key, direction: prev.direction === "asc" ? "desc" : "asc" } : { key, direction: "asc" },
    );
  }

  const filtered = useMemo(() => {
    let result = products;
    if (search.trim()) {
      const q = search.trim().toLowerCase();
      result = result.filter((p) => p.name.toLowerCase().includes(q) || (p.code ?? "").toLowerCase().includes(q));
    }
    if (categoryId !== "all") result = result.filter((p) => p.category?.id === categoryId);
    if (status === "active") result = result.filter((p) => p.active);
    else if (status === "inactive") result = result.filter((p) => !p.active);
    for (const flag of activeFlags) result = result.filter((p) => Boolean(p[flag]));

    return [...result].sort((a, b) => {
      let aVal: string | number = a.name;
      let bVal: string | number = b.name;
      if (sort.key === "price") {
        aVal = a.price;
        bVal = b.price;
      } else if (sort.key === "stock") {
        aVal = a.product_variants.reduce((s, v) => s + v.stock.available, 0);
        bVal = b.product_variants.reduce((s, v) => s + v.stock.available, 0);
      }
      if (aVal < bVal) return sort.direction === "asc" ? -1 : 1;
      if (aVal > bVal) return sort.direction === "asc" ? 1 : -1;
      return 0;
    });
  }, [products, search, categoryId, status, activeFlags, sort]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const paginated = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  async function handleActiveToggle(p: ProductType) {
    if (pendingToggles.has(p.id)) return;
    const next = !p.active;
    setPendingToggles((prev) => new Set(prev).add(p.id));
    setProducts((prev) => prev.map((x) => (x.id === p.id ? { ...x, active: next } : x)));
    try {
      const res = await fetch(`/api/admin/products/${p.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ active: next }),
      });
      if (!res.ok) throw new Error();
      toast.success(next ? "Produto ativado" : "Produto desativado");
    } catch {
      setProducts((prev) => prev.map((x) => (x.id === p.id ? { ...x, active: p.active } : x)));
      toast.error("Erro ao atualizar produto");
    } finally {
      setPendingToggles((prev) => {
        const s = new Set(prev);
        s.delete(p.id);
        return s;
      });
    }
  }

  async function handleDelete(id: string) {
    try {
      const res = await fetch(`/api/admin/products/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error();
      setProducts((prev) => prev.map((p) => (p.id === id ? { ...p, active: false } : p)));
      setConfirmDelete(null);
      toast.success("Produto desativado");
    } catch {
      toast.error("Erro ao desativar produto");
    }
  }

  const categoryOptions = [
    { value: "all", label: "Todas as categorias" },
    ...categories.filter((c) => c.active).map((c) => ({ value: c.id, label: c.name_pt })),
  ];

  const columns = getProductsTableColumns({
    pendingToggles,
    confirmDelete,
    onActiveToggle: handleActiveToggle,
    onConfirmDelete: setConfirmDelete,
    onDelete: handleDelete,
  });

  const isFiltering = search.trim() !== "" || categoryId !== "all" || status !== "all" || activeFlags.length > 0;

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 md:gap-0">
        <div>
          <h1 className="font-poppins font-black text-2xl text-white tracking-wide">PRODUTOS</h1>
          <p className="font-mono text-[11px] uppercase tracking-widest text-white/25 mt-1">
            {"// "}{filtered.length} resultado{filtered.length !== 1 ? "s" : ""}
            {products.length !== filtered.length ? ` de ${products.length}` : ""}
          </p>
        </div>
        <Link href="/admin/products/new">
          <Button variant="primary" size="md"><Plus size={15} />Novo Produto</Button>
        </Link>
      </div>

      <ProductsFilterBar
        search={search}
        categoryId={categoryId}
        status={status}
        activeFlags={activeFlags}
        categoryOptions={categoryOptions}
        onSearchChange={(v) => { setSearch(v); setPage(1); }}
        onCategoryChange={(v) => { setCategoryId(v); setPage(1); }}
        onStatusChange={(v) => { setStatus(v); setPage(1); }}
        onToggleFlag={toggleFlag}
      />

      {filtered.length === 0 ? (
        <AsciiEmpty
          message={isFiltering ? "Nenhum resultado" : "Sem produtos ainda"}
          description={isFiltering ? "Ajuste os filtros para ver mais resultados." : "Crie seu primeiro produto para começar."}
          cta={!isFiltering ? <Link href="/admin/products/new"><Button variant="primary" size="sm"><Plus size={13} />Criar primeiro produto</Button></Link> : undefined}
        />
      ) : (
        <Table columns={columns} data={paginated} keyExtractor={(p) => p.id} sort={sort} onSort={handleSort} />
      )}

      {totalPages > 1 && (
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 md:gap-0 border-t border-white/5 pt-4">
          <span className="font-mono text-[11px] uppercase tracking-widest text-white/20">
            {"// "}Página {page}/{totalPages} · {filtered.length} produto{filtered.length !== 1 ? "s" : ""}
          </span>
          <div className="flex items-center gap-1">
            <button type="button" disabled={page === 1} onClick={() => setPage((p) => Math.max(1, p - 1))} className="px-3 py-1.5 font-mono text-[11px] uppercase tracking-widest border border-white/8 text-white/30 hover:border-brand-pink/30 hover:text-white/60 disabled:opacity-30 disabled:cursor-not-allowed transition-all duration-150">{"// "}← Ant</button>
            {Array.from({ length: Math.min(totalPages, 7) }, (_, i) => {
              const pageNum = totalPages <= 7 ? i + 1 : page <= 4 ? i + 1 : page >= totalPages - 3 ? totalPages - 6 + i : page - 3 + i;
              return (
                <button key={pageNum} type="button" onClick={() => setPage(pageNum)} className={clsx("w-8 h-8 font-mono text-[11px] border transition-all duration-150", pageNum === page ? "border-brand-pink/60 text-brand-pink bg-brand-pink/10" : "border-white/8 text-white/25 hover:border-white/20 hover:text-white/50")}>
                  {pageNum}
                </button>
              );
            })}
            <button type="button" disabled={page === totalPages} onClick={() => setPage((p) => Math.min(totalPages, p + 1))} className="px-3 py-1.5 font-mono text-[11px] uppercase tracking-widest border border-white/8 text-white/30 hover:border-brand-pink/30 hover:text-white/60 disabled:opacity-30 disabled:cursor-not-allowed transition-all duration-150">{"// "}Prox →</button>
          </div>
        </div>
      )}
    </div>
  );
}
