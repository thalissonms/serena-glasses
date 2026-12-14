/**
 * Page: /products — listagem do catálogo desktop/mobile com normalização segura de searchParams.
 *
 * Previne exceções quando parâmetros de filtro vêm duplicados na URL.
 *
 * Usado em: rotas públicas /products e filtros de vitrine.
 */
export const dynamic = "force-dynamic";

import NewArrivalsMobile from "@features/home/components/mobile/NewArrivalsMobile";
import { ProductsPageContent } from "@features/products/components/ProductsPageContent";
import { getAllProducts } from "@features/products/services/productService";
import type { ListingParams } from "@features/products/types/productsFindParams.types";
import { filterAndSortProducts } from "@features/products/utils/filterProductsByParams";
import StarsBackground from "@shared/components/layout/Backgrounds/StarsBackground";
import { ResponsiveView } from "@shared/components/ResponsiveView";
import { firstSearchParam } from "@shared/utils/searchParams";

interface Props {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

export default async function ProductsPage({ searchParams }: Props) {
  const sp = await searchParams;
  const params: ListingParams = {
    category: firstSearchParam(sp.category),
    subcategory: firstSearchParam(sp.subcategory),
    outlet: firstSearchParam(sp.outlet),
    sale: firstSearchParam(sp.sale),
    new: firstSearchParam(sp.new),
    sort: firstSearchParam(sp.sort),
    color: firstSearchParam(sp.color),
    shape: firstSearchParam(sp.shape),
  };
  const products = filterAndSortProducts(await getAllProducts(), params);

  return (
    <ResponsiveView
      desktop={
        <div className="z-10">
          <StarsBackground>
            <ProductsPageContent products={products} params={params} />
          </StarsBackground>
        </div>
      }
      mobile={
        <NewArrivalsMobile
          news={!params.category}
          products={products}
          category={params.category}
        />
      }
    />
  );
}
