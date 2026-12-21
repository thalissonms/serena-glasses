/**
 * Types: productVariant — contrato de variante e cálculo de estoque no painel admin.
 *
 * Expõe total cadastrado, reservado em pedidos ativos e saldo disponível.
 *
 * Usado em: ProductVariantCard, ProductVariantsTab, productEdit.service, products.types.
 */
export interface VariantStockType {
  total: number;
  reserved: number;
  available: number;
}

export interface VariantWithStockInterface {
  id: string;
  color_name: string;
  color_hex: string;
  in_stock: boolean;
  stock: VariantStockType;
}
