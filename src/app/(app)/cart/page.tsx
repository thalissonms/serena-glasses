"use client";
/**
 * Page: /cart — página de carrinho com alternância responsiva e fallback de hidratação.
 *
 * Renderiza StorefrontLoader antes do mount para evitar flash de carrinho vazio ou rodapé no reload.
 *
 * Usado em: navegação do carrinho do storefront.
 */

import { useCartStore } from "@features/cart/store/cart.store";
import CartPageContent from "@features/cart/components/CartPageContent";
import CartModalContent from "@features/cart/components/mobile/CartModalContent";
import { StorefrontLoader } from "@shared/components/ui/StorefrontLoader";
import { useMounted } from "@shared/hooks/useMounted";

export default function CartPage() {
  const { items, removeItem, updateQuantity } = useCartStore();
  const mounted = useMounted();

  if (!mounted) return <StorefrontLoader />;

  const currentItems = items;

  function changeQty(variantId: string, delta: number) {
    const item = currentItems.find((i) => i.variantId === variantId);
    if (item) updateQuantity(variantId, item.quantity + delta);
  }

  return (
    <>
      <div className="hidden md:block">
        <CartPageContent
          items={currentItems}
          removeItem={removeItem}
          changeQty={changeQty}
        />
      </div>
      <div className="md:hidden">
        <CartModalContent />
      </div>
    </>
  );
}
