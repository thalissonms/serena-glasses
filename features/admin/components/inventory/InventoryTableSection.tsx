"use client";
/**
 * Component: InventoryTableSection — tabela de variantes com edição inline de estoque e status.
 *
 * Mantém rascunho local por linha, links diretos para /admin/products/[id] e persistência
 * sob demanda via callback onSave.
 *
 * Usado em: InventoryListClient.
 */
import { useEffect, useState } from "react";
import Link from "next/link";
import { AlertTriangle, Check, Save, XCircle } from "lucide-react";
import type { InventoryVariant } from "@features/admin/components/inventory/InventoryListClient";
import { AsciiEmpty } from "@features/admin/components/motifs/AsciiEmpty";
import { Button } from "@features/admin/components/primitives/Button";

interface TableProps {
  variants: InventoryVariant[];
  savingId: string | null;
  onSave: (id: string, payload: { stock_quantity: number; in_stock: boolean }) => Promise<boolean>;
}

function StockBadge({ qty }: { qty: number }) {
  if (qty === 0) {
    return (
      <span className="inline-flex items-center gap-1 px-2 py-0.5 font-mono text-[10px] border border-red-500/30 bg-red-500/8 text-red-400">
        <XCircle size={11} />
        ZERADO
      </span>
    );
  }
  if (qty < 3) {
    return (
      <span className="inline-flex items-center gap-1 px-2 py-0.5 font-mono text-[10px] border border-brand-pink/30 bg-brand-pink/8 text-brand-pink">
        <AlertTriangle size={11} />
        CRÍTICO
      </span>
    );
  }
  if (qty < 10) {
    return (
      <span className="inline-flex items-center gap-1 px-2 py-0.5 font-mono text-[10px] border border-[#FFD700]/30 bg-[#FFD700]/8 text-[#FFD700]">
        BAIXO
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 px-2 py-0.5 font-mono text-[10px] border border-emerald-500/30 bg-emerald-500/8 text-emerald-400">
      <Check size={11} />
      OK
    </span>
  );
}

function InventoryVariantRow({
  variant,
  isSaving,
  onSave,
}: {
  variant: InventoryVariant;
  isSaving: boolean;
  onSave: TableProps["onSave"];
}) {
  const [qtyInput, setQtyInput] = useState(String(variant.stock_quantity));
  const [inStockDraft, setInStockDraft] = useState(Boolean(variant.in_stock));

  useEffect(() => {
    setQtyInput(String(variant.stock_quantity));
    setInStockDraft(Boolean(variant.in_stock));
  }, [variant.stock_quantity, variant.in_stock]);

  const parsedQty = qtyInput.trim() === "" ? NaN : Number(qtyInput);
  const isValidQty = Number.isInteger(parsedQty) && parsedQty >= 0;
  const isDirty =
    isValidQty &&
    (parsedQty !== variant.stock_quantity || inStockDraft !== Boolean(variant.in_stock));
  const displayCode =
    variant.variant_code ??
    `${variant.product_code ?? "—"}-${variant.color_name.slice(0, 3).toUpperCase()}`;

  async function commitSave() {
    if (!isDirty || !isValidQty || isSaving) return;
    await onSave(variant.id, { stock_quantity: parsedQty, in_stock: inStockDraft });
  }

  return (
    <tr
      className={`border-b border-white/5 bg-[#0a0a0a] transition-colors ${
        variant.stock_quantity === 0 ? "hover:bg-red-500/4" : "hover:bg-brand-pink/4"
      }`}
    >
      <td className="px-4 py-3 font-mono text-[12px]">
        <Link
          href={`/admin/products/${variant.product_id}`}
          className="text-brand-pink/60 hover:text-brand-pink transition-colors underline-offset-4 hover:underline"
        >
          {`// ${displayCode}`}
        </Link>
      </td>
      <td className="px-4 py-3 font-mono text-[13px]">
        <Link
          href={`/admin/products/${variant.product_id}`}
          className="text-white/75 hover:text-brand-pink transition-colors underline-offset-4 hover:underline"
        >
          {variant.product_name}
        </Link>
      </td>
      <td className="px-4 py-3">
        <div className="flex items-center gap-2">
          <span
            className="w-4 h-4 border border-white/15 shrink-0"
            style={{ backgroundColor: variant.color_hex }}
          />
          <span className="font-mono text-[12px] text-white/50">{variant.color_name}</span>
        </div>
      </td>
      <td className="px-4 py-3">
        <div className="flex items-center gap-2">
          <input
            type="number"
            min={0}
            step={1}
            value={qtyInput}
            onChange={(e) => setQtyInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                void commitSave();
              }
            }}
            aria-label={`Estoque de ${variant.product_name} ${variant.color_name}`}
            className={`w-20 bg-[#050505] border px-2 py-1 font-mono text-[13px] rounded-none outline-none transition-colors ${
              !isValidQty
                ? "border-red-500/60 text-red-400"
                : isDirty
                  ? "border-brand-pink/60 text-white"
                  : "border-white/10 text-white/80 focus:border-brand-pink"
            }`}
          />
          <StockBadge qty={isValidQty ? parsedQty : variant.stock_quantity} />
        </div>
      </td>
      <td className="px-4 py-3">
        <button
          type="button"
          onClick={() => setInStockDraft((prev) => !prev)}
          disabled={isSaving}
          aria-pressed={inStockDraft}
          className="inline-flex items-center gap-2.5 cursor-pointer disabled:opacity-40"
        >
          <span
            className={`relative w-10 h-5 border transition-all ${
              inStockDraft
                ? "bg-brand-pink/15 border-brand-pink/40"
                : "bg-white/4 border-white/10"
            }`}
          >
            <span
              className={`absolute top-0.5 w-4 h-4 transition-all ${
                inStockDraft ? "left-5 bg-brand-pink" : "left-0.5 bg-white/20"
              }`}
            />
          </span>
          <span
            className={`font-mono text-[11px] uppercase tracking-widest ${
              inStockDraft ? "text-emerald-400/80" : "text-red-400/60"
            }`}
          >
            {inStockDraft ? "Ativo" : "Pausado"}
          </span>
        </button>
      </td>
      <td className="px-4 py-3">
        <Button
          variant={isDirty ? "primary" : "secondary"}
          size="sm"
          disabled={!isDirty || !isValidQty}
          loading={isSaving}
          onClick={commitSave}
        >
          <Save size={13} />
          Salvar
        </Button>
      </td>
    </tr>
  );
}

export function InventoryTableSection({ variants, savingId, onSave }: TableProps) {
  return (
    <div className="border border-white/8 overflow-x-auto">
      <table className="w-full border-collapse">
        <thead>
          <tr className="bg-[#0a0a0a] shadow-[inset_1px_1px_0_rgba(255,255,255,0.05)]">
            {["CÓDIGO", "PRODUTO", "COR", "ESTOQUE", "STATUS LOJA", "AÇÃO"].map((label) => (
              <th
                key={label}
                className="px-4 py-3 font-mono text-[10px] uppercase tracking-[0.25em] text-white/30 font-normal border-b border-white/8 text-left whitespace-nowrap"
              >
                {`// ${label}`}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {variants.length === 0 ? (
            <tr>
              <td colSpan={6}>
                <AsciiEmpty
                  message="Nenhuma variante encontrada"
                  description="Ajuste os filtros ou a busca"
                />
              </td>
            </tr>
          ) : (
            variants.map((variant) => (
              <InventoryVariantRow
                key={variant.id}
                variant={variant}
                isSaving={savingId === variant.id}
                onSave={onSave}
              />
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}
