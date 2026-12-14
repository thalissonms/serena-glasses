/**
 * Component: CouponsListClient — listagem com abas Ativos/Expirados/Todos e busca para cupons.
 */
"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Plus, Search, Tag, X } from "lucide-react";
import { toast } from "sonner";
import { CouponsTableSection } from "@features/admin/components/coupons/CouponsTableSection";
import { Button } from "@features/admin/components/primitives/Button";
import { Input } from "@features/admin/components/primitives/Input";
import type { CouponRow } from "@features/coupons/types/coupon.types";

export type { CouponRow };

type Tab = "active" | "expired" | "all";
const PAGE_SIZE = 20;

export function CouponsListClient({ coupons: initial }: { coupons: CouponRow[] }) {
  const router = useRouter();
  const [coupons, setCoupons] = useState(initial);
  const [tab, setTab] = useState<Tab>("all");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [pendingToggles, setPendingToggles] = useState<Set<string>>(new Set());
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null);

  const tabCounts = useMemo(() => {
    const now = new Date();
    return {
      active: coupons.filter((c) => c.active && (!c.valid_until || new Date(c.valid_until) >= now)).length,
      expired: coupons.filter((c) => !c.active || (!!c.valid_until && new Date(c.valid_until) < now)).length,
      all: coupons.length,
    };
  }, [coupons]);

  const filtered = useMemo(() => {
    const now = new Date();
    let list = coupons;
    if (tab === "active") {
      list = list.filter((c) => c.active && (!c.valid_until || new Date(c.valid_until) >= now));
    } else if (tab === "expired") {
      list = list.filter((c) => !c.active || (!!c.valid_until && new Date(c.valid_until) < now));
    }
    if (search.trim()) {
      const q = search.trim().toLowerCase();
      list = list.filter(
        (c) => c.code.toLowerCase().includes(q) || (c.description?.toLowerCase().includes(q) ?? false),
      );
    }
    return list;
  }, [coupons, tab, search]);

  const pages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const paginated = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  async function handleToggleActive(coupon: CouponRow) {
    if (pendingToggles.has(coupon.id)) return;
    setPendingToggles((prev) => new Set(prev).add(coupon.id));
    const next = !coupon.active;
    try {
      const res = await fetch(`/api/admin/coupons/${coupon.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ active: next }),
      });
      if (!res.ok) throw new Error();
      setCoupons((prev) => prev.map((c) => (c.id === coupon.id ? { ...c, active: next } : c)));
      toast.success(next ? "Cupom ativado" : "Cupom desativado");
      router.refresh();
    } catch {
      toast.error("Erro ao atualizar cupom");
    } finally {
      setPendingToggles((prev) => {
        const s = new Set(prev);
        s.delete(coupon.id);
        return s;
      });
    }
  }

  async function handleDelete(id: string) {
    try {
      const res = await fetch(`/api/admin/coupons/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error();
      setCoupons((prev) => prev.map((c) => (c.id === id ? { ...c, active: false } : c)));
      setConfirmDelete(null);
      toast.success("Cupom desativado");
      router.refresh();
    } catch {
      toast.error("Erro ao desativar cupom");
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-start justify-between">
        <div>
          <div className="flex items-center gap-3 mb-1">
            <Tag size={18} className="text-brand-pink" />
            <h1 className="font-poppins font-black text-2xl text-white tracking-wide">CUPONS</h1>
          </div>
          <p className="font-mono text-[12px] uppercase tracking-widest text-white/25">
            {`// ${coupons.length} cupons no sistema`}
          </p>
        </div>
        <Link href="/admin/coupons/new">
          <Button variant="primary" size="sm">
            <Plus size={14} /> Novo Cupom
          </Button>
        </Link>
      </div>

      <div className="flex items-end gap-0 border-b border-white/8 flex-wrap">
        {(["all", "active", "expired"] as const).map((t) => {
          const labels = { all: "Todos", active: "Ativos", expired: "Expirados / Inativos" };
          const active = tab === t;
          return (
            <button
              key={t}
              type="button"
              onClick={() => {
                setTab(t);
                setPage(1);
              }}
              className={`relative px-5 py-2.5 font-mono text-[11px] uppercase tracking-[0.2em] border-b-2 transition-all ${
                active ? "text-brand-pink border-brand-pink -mb-px" : "text-white/30 border-transparent hover:text-white/60"
              }`}
            >
              {labels[t]}
              <span className={`ml-2 font-mono text-[10px] ${active ? "text-brand-pink/60" : "text-white/15"}`}>
                {tabCounts[t]}
              </span>
            </button>
          );
        })}
        <div className="flex-1" />
        <div className="mb-2 w-64">
          <Input
            placeholder="Buscar código ou descrição..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            prefix={<Search size={14} />}
            suffix={
              search ? (
                <button type="button" onClick={() => setSearch("")} className="pr-3 text-white/25 hover:text-white/60">
                  <X size={14} />
                </button>
              ) : null
            }
          />
        </div>
      </div>

      <CouponsTableSection
        paginated={paginated}
        totalFiltered={filtered.length}
        page={page}
        pages={pages}
        pendingToggles={pendingToggles}
        confirmDelete={confirmDelete}
        onPageChange={setPage}
        onToggleActive={handleToggleActive}
        onConfirmDelete={setConfirmDelete}
        onDelete={handleDelete}
      />
    </div>
  );
}
