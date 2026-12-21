/**
 * Component: ProductCreateClient — página cliente multi-tab de criação de produto no admin.
 */
"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { clsx } from "clsx";
import { AlertCircle, ArrowLeft, ArrowRight } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@features/admin/components/primitives/Button";
import { ProductCreateDetailsTab } from "@features/admin/components/products/ProductCreateDetailsTab";
import { ProductCreateSecondaryTabs } from "@features/admin/components/products/ProductCreateSecondaryTabs";
import { TABS_CREATE } from "@features/admin/consts/tabs.const";
import { useProductCreate } from "@features/admin/hooks/product/useProductCreate";
import { productCreateFormSchema } from "@features/admin/schemas/product/form/productCreateForm.schema";
import type { ProductCreateFormData } from "@features/admin/types/product/productCreateFormData.types";
import type { TabId } from "@features/admin/types/product/tabId.types";
import { isApiError } from "@features/admin/utils/isApiError";
import { toSlug } from "@features/admin/utils/stringToSlug";
import type { CategoryRow } from "@features/categories/types/category.types";

interface Props {
  categories: CategoryRow[];
}

const DETAILS_FIELDS: (keyof ProductCreateFormData)[] = ["name", "slug", "price", "weight"];
const TEXTS_FIELDS: (keyof ProductCreateFormData)[] = ["description", "seo_title", "seo_description"];

export default function ProductCreateClient({ categories }: Props) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<TabId>("details");
  const slugTouched = useRef(false);
  const createMutation = useProductCreate();

  const { register, handleSubmit, watch, setValue, setError, control, formState: { errors } } =
    useForm<ProductCreateFormData>({
      resolver: zodResolver(productCreateFormSchema),
      defaultValues: {
        name: "", slug: "", price: "", compare_at_price: "", weight: "", category_id: "",
        max_installments: "1", description: "", short_description: "", featured: false,
        is_new: false, is_sale: false, is_outlet: false, frame_shape: "", frame_material: "",
        lens_type: "", seo_title: "", seo_description: "",
      },
    });

  const nameValue = watch("name");
  useEffect(() => {
    if (!slugTouched.current) setValue("slug", toSlug(nameValue ?? ""), { shouldValidate: false });
  }, [nameValue, setValue]);

  const detailsHasError = DETAILS_FIELDS.some((k) => k in errors);
  const textsHasError = TEXTS_FIELDS.some((k) => k in errors);

  async function onSubmit(data: ProductCreateFormData) {
    try {
      const { id, code } = await createMutation.mutateAsync(data);
      toast.success(`Produto criado! SKU: ${code}`);
      router.push(`/admin/products/${id}`);
    } catch (err: unknown) {
      if (isApiError(err)) {
        if (err.status === 409) {
          setError("slug", { message: "Slug já em uso — tente outro" });
          setActiveTab("details");
          return;
        }
        toast.error(err.message);
        return;
      }
      toast.error("Erro inesperado ao criar produto");
    }
  }

  const categoryOptions = [
    { value: "", label: "Sem categoria" },
    ...categories.filter((c) => c.active).map((c) => ({ value: c.id, label: c.name_pt })),
  ];

  return (
    <div className="max-w-4xl mx-auto">
      <div className="flex items-center gap-4 mb-8">
        <Link
          href="/admin/products"
          className="flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-widest text-white/25 hover:text-brand-pink/60 transition-colors duration-150"
        >
          <ArrowLeft size={13} />
          Produtos
        </Link>
        <div className="flex-1 h-px bg-white/5" />
        <h1 className="font-poppins text-2xl text-white tracking-wide">NOVO PRODUTO</h1>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} noValidate>
        <div className="flex border-b border-white/8 bg-[#0a0a0a]">
          {TABS_CREATE.map((tab) => {
            const hasError = (tab.id === "details" && detailsHasError) || (tab.id === "texts" && textsHasError);
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={clsx(
                  "relative px-5 py-3 font-mono text-[11px] uppercase tracking-[0.2em] transition-colors duration-150 flex items-center gap-1.5 outline-none",
                  "after:absolute after:bottom-0 after:left-0 after:right-0 after:h-0.5 after:bg-brand-pink after:transition-transform after:duration-200 after:origin-left",
                  activeTab === tab.id ? "text-white after:scale-x-100" : "text-white/30 hover:text-white/60 after:scale-x-0",
                )}
              >
                {tab.label}
                {hasError && <AlertCircle size={12} className="text-red-400 shrink-0" />}
              </button>
            );
          })}
        </div>

        <div className="bg-[#0a0a0a] border border-white/5 border-t-0 p-6">
          <ProductCreateDetailsTab
            active={activeTab === "details"}
            register={register}
            control={control}
            errors={errors}
            categoryOptions={categoryOptions}
            slugTouched={slugTouched}
          />
          <ProductCreateSecondaryTabs
            activeTab={activeTab as "details" | "texts" | "media"}
            register={register}
            errors={errors}
          />
        </div>

        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 md:gap-0 mt-6 pt-6 border-t border-white/5">
          <Link href="/admin/products" className="font-mono text-[11px] uppercase tracking-widest text-white/20 hover:text-white/40 transition-colors duration-150">
            {"// "}← Cancelar
          </Link>
          <Button type="submit" variant="primary" size="lg" loading={createMutation.isPending}>
            Criar Produto
            <ArrowRight size={16} />
          </Button>
        </div>
      </form>
    </div>
  );
}
