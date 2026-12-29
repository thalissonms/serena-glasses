"use client";
/**
 * Component: ProductEditClient — edição de produto em abas com controle de publicação ativa.
 *
 * Permite alternar o status active via PATCH /api/admin/products/[id] e preserva o estado
 * dos formulários de detalhes, variantes, imagens, vídeo e SEO entre abas.
 *
 * Usado em: src/app/admin/(app)/products/[id]/page.tsx.
 */
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { clsx } from "clsx";
import { ArrowLeft, Eye, EyeOff } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@features/admin/components/primitives/Badge";
import { Button } from "@features/admin/components/primitives/Button";
import { ImagesTab } from "@features/admin/components/products/ProductImagesTab";
import { ProductDetailsTab } from "@features/admin/components/products/ProductDetailsTab";
import { SeoTab } from "@features/admin/components/products/ProductSeoTab";
import { VariantsTab } from "@features/admin/components/products/ProductVariantsTab";
import { VideoTab } from "@features/admin/components/products/ProductVideoTab";
import { TABS_EDIT } from "@features/admin/consts/tabs.const";
import type { ProductEditData } from "@features/admin/services/productEdit.service";
import type { TabId } from "@features/admin/types/product/tabId.types";
import type { CategoryWithSubs } from "@features/categories/types/category.types";

interface Props {
  product: ProductEditData;
  categories: CategoryWithSubs[];
}

export default function ProductEditClient({ product, categories }: Props) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<TabId>("details");
  const [isActive, setIsActive] = useState(product.active);
  const [togglingActive, setTogglingActive] = useState(false);

  async function handleToggleActive() {
    const nextActive = !isActive;
    setTogglingActive(true);
    try {
      const res = await fetch(`/api/admin/products/${product.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ active: nextActive }),
      });
      if (!res.ok) {
        const json = (await res.json().catch(() => null)) as { error?: string } | null;
        toast.error(json?.error ?? "Erro ao atualizar status do produto");
        return;
      }
      setIsActive(nextActive);
      toast.success(nextActive ? "Produto publicado na loja" : "Produto desativado");
      router.refresh();
    } catch {
      toast.error("Erro ao atualizar status do produto");
    } finally {
      setTogglingActive(false);
    }
  }

  return (
    <div className="max-w-5xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 mb-8">
        <div className="flex flex-col gap-1.5">
          <Link
            href="/admin/products"
            className="flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-widest text-white/25 hover:text-brand-pink/60 transition-colors w-fit"
          >
            <ArrowLeft size={13} />
            Produtos
          </Link>
          <div className="flex items-center gap-3 flex-wrap">
            <h1 className="font-poppins font-black text-2xl text-white tracking-wide leading-tight">
              {product.name}
            </h1>
            <Badge
              variant={isActive ? "ready" : "pending"}
              label={isActive ? "ATIVO" : "RASCUNHO / INATIVO"}
            />
          </div>
          {product.code && (
            <p className="font-mono text-[12px] uppercase tracking-[0.25em] text-brand-pink/50">
              {`// SKU: ${product.code}`}
            </p>
          )}
        </div>
        <Button
          variant={isActive ? "danger" : "primary"}
          size="sm"
          loading={togglingActive}
          onClick={handleToggleActive}
        >
          {isActive ? <EyeOff size={14} /> : <Eye size={14} />}
          {isActive ? "Desativar" : "Publicar"}
        </Button>
      </div>

      <div className="flex border-b border-white/8 bg-[#0a0a0a] overflow-x-auto">
        {TABS_EDIT.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id)}
            className={clsx(
              "relative px-5 py-3 font-mono text-[11px] uppercase tracking-[0.2em] transition-colors duration-150 whitespace-nowrap",
              "after:absolute after:bottom-0 after:left-0 after:right-0 after:h-0.5",
              "after:bg-brand-pink after:transition-transform after:duration-200 after:origin-left",
              "outline-none",
              activeTab === tab.id
                ? "text-white after:scale-x-100"
                : "text-white/30 hover:text-white/60 after:scale-x-0",
            )}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div className="bg-[#0a0a0a] border border-white/5 border-t-0 p-6">
        <div className={clsx(activeTab !== "details" && "hidden")}>
          <ProductDetailsTab product={product} categories={categories} />
        </div>
        <div className={clsx(activeTab !== "variants" && "hidden")}>
          <VariantsTab
            productId={product.id}
            initialVariants={product.variants}
          />
        </div>
        <div className={clsx(activeTab !== "images" && "hidden")}>
          <ImagesTab productId={product.id} initialImages={product.images} />
        </div>
        <div className={clsx(activeTab !== "video" && "hidden")}>
          <VideoTab
            productId={product.id}
            initialVideoUrl={product.video_url}
          />
        </div>
        <div className={clsx(activeTab !== "seo" && "hidden")}>
          <SeoTab
            productId={product.id}
            initialData={{
              seo_title: product.seo_title,
              seo_description: product.seo_description,
              seo_keywords: product.seo_keywords,
            }}
          />
        </div>
      </div>
    </div>
  );
}
