/**
 * Types: productImage — contrato de imagem de produto no painel admin.
 *
 * Representa imagem persistida na tabela product_images para edição e reordenação.
 *
 * Usado em: ProductImagesTab, productEdit.service, productImage.service.
 */
export interface ProductImageInterface {
  id: string;
  url: string;
  alt: string | null;
  position: number;
}
