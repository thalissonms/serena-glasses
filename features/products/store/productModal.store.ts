/**
 * Store: productModal — estado do modal de visualização rápida de produto no desktop.
 *
 * Armazena flag isOpen e o produto selecionado para inspeção rápida.
 *
 * Usado em: ProductCardY2K, ProductsPageContent, ProductModal.
 */
import { create } from "zustand";
import type { Product } from "@features/products/types/product.types";

interface ProductModalState {
  isOpen: boolean;
  selectedProduct: Product | null;
  openModal: (product: Product) => void;
  closeModal: () => void;
}

export const useProductModal = create<ProductModalState>((set) => ({
  isOpen: false,
  selectedProduct: null,
  openModal: (product) => set({ isOpen: true, selectedProduct: product }),
  closeModal: () => set({ isOpen: false, selectedProduct: null }),
}));
