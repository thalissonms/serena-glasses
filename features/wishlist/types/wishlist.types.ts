/**
 * Types: wishlist — contratos da lista de desejos no cliente e integração React Query.
 *
 * Centraliza formatos de item resumido, item completo com produto de domínio e toggle.
 *
 * Usado em: useWishlist, WishlistDropdown, WishlistPageContent, WishlistMobileContent.
 */
import type { Product } from "@features/products/types/product.types";

export interface WishlistProductSummary {
  id: string;
  slug: string;
  name: string;
  price: number;
  compare_at_price: number | null;
  product_images: { url: string; alt: string | null; position: number }[];
}

export interface WishlistItem {
  id: string;
  product_id: string;
  products: WishlistProductSummary | null;
}

export interface WishlistFullItem {
  id: string;
  product_id: string;
  product: Product | null;
}

export interface WishlistToggleVariables {
  productId: string;
  isWishlisted: boolean;
}
