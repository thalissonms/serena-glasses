/**
 * Store: cart — estado persistido do carrinho, cupom aplicado e frete selecionado.
 *
 * Valida hidratação do localStorage com Zod v4 (version, partialize, merge) contra dados corrompidos.
 *
 * Usado em: useAddToCart, CartMobileContent, Checkout, CouponInput, ShippingOptions.
 */
import { create } from "zustand";
import { persist } from "zustand/middleware";
import { z } from "zod";
import type { CartItem } from "@features/cart/types/cart.types";
import {
  COUPON_DISCOUNT_TYPES,
  type AppliedCouponInterface,
} from "@features/coupons/types/coupon.types";
import type { ShippingQuoteOption } from "@shared/lib/melhor-envio/types";

const cartItemSchema = z.object({
  variantId: z.string().min(1),
  productId: z.string().min(1),
  slug: z.string().min(1),
  name: z.string().min(1),
  price: z.number().nonnegative(),
  compareAtPrice: z.number().nonnegative().optional(),
  quantity: z.number().int().positive(),
  image: z.string(),
  color: z.object({ name: z.string(), hex: z.string() }),
  maxInstallments: z.number().int().min(1).max(12),
});

const appliedCouponSchema = z.object({
  coupon_id: z.string(),
  code: z.string().min(1),
  discount_type: z.enum(COUPON_DISCOUNT_TYPES),
  discount_value: z.number().nonnegative(),
  discount_applied_cents: z.number().int().nonnegative(),
  free_shipping: z.boolean().optional(),
});

const shippingOptionSchema = z.object({
  id: z.number().int(),
  name: z.string(),
  company_name: z.string(),
  price: z.number().int().nonnegative(),
  original_price: z.number().int().nonnegative(),
  delivery_days: z.number().int().nonnegative(),
  free_reason: z.enum(["city", "threshold"]).optional(),
});

const persistedCartSchema = z.object({
  items: z.array(cartItemSchema).default([]),
  appliedCoupon: appliedCouponSchema.nullable().default(null),
  selectedShipping: shippingOptionSchema.nullable().default(null),
});

function sanitizePersistedCart(raw: unknown): Pick<CartStore, "items" | "appliedCoupon" | "selectedShipping"> {
  const parsed = persistedCartSchema.safeParse(raw);
  if (parsed.success) return parsed.data;
  const rawObj = raw && typeof raw === "object" ? (raw as Record<string, unknown>) : {};
  const items = Array.isArray(rawObj.items)
    ? rawObj.items
        .map((i) => cartItemSchema.safeParse(i))
        .filter((r) => r.success)
        .map((r) => r.data)
    : [];
  const couponRes = appliedCouponSchema.safeParse(rawObj.appliedCoupon);
  const shippingRes = shippingOptionSchema.safeParse(rawObj.selectedShipping);
  return {
    items,
    appliedCoupon: couponRes.success ? couponRes.data : null,
    selectedShipping: shippingRes.success ? shippingRes.data : null,
  };
}

interface CartStore {
  items: CartItem[];
  appliedCoupon: AppliedCouponInterface | null;
  selectedShipping: ShippingQuoteOption | null;
  addItem: (item: CartItem) => void;
  removeItem: (variantId: string) => void;
  updateQuantity: (variantId: string, quantity: number) => void;
  clearCart: () => void;
  applyCoupon: (coupon: AppliedCouponInterface) => void;
  removeCoupon: () => void;
  setSelectedShipping: (shipping: ShippingQuoteOption | null) => void;
}

export const useCartStore = create<CartStore>()(
  persist(
    (set) => ({
      items: [],
      appliedCoupon: null,
      selectedShipping: null,

      addItem: (newItem) =>
        set((state) => {
          const existing = state.items.find((i) => i.variantId === newItem.variantId);
          const newItems = existing
            ? state.items.map((i) =>
                i.variantId === newItem.variantId
                  ? { ...i, quantity: i.quantity + newItem.quantity }
                  : i,
              )
            : [...state.items, newItem];
          return { items: newItems, appliedCoupon: null, selectedShipping: null };
        }),

      removeItem: (variantId) =>
        set((state) => ({
          items: state.items.filter((i) => i.variantId !== variantId),
          appliedCoupon: null,
          selectedShipping: null,
        })),

      updateQuantity: (variantId, quantity) =>
        set((state) => ({
          items:
            quantity <= 0
              ? state.items.filter((i) => i.variantId !== variantId)
              : state.items.map((i) => (i.variantId === variantId ? { ...i, quantity } : i)),
          appliedCoupon: null,
          selectedShipping: null,
        })),

      clearCart: () => set({ items: [], appliedCoupon: null, selectedShipping: null }),

      applyCoupon: (coupon) => set({ appliedCoupon: coupon }),

      removeCoupon: () => set({ appliedCoupon: null }),

      setSelectedShipping: (shipping) => set({ selectedShipping: shipping }),
    }),
    {
      name: "serena-cart",
      version: 1,
      partialize: (state) => ({
        items: state.items,
        appliedCoupon: state.appliedCoupon,
        selectedShipping: state.selectedShipping,
      }),
      migrate: (persisted) => sanitizePersistedCart(persisted),
      merge: (persisted, current) => ({
        ...current,
        ...sanitizePersistedCart(persisted),
      }),
    },
  ),
);
