/**
 * Constants: products — limites de estoque baixo e reexportação de status de reserva.
 *
 * Fonte canônica de STOCK_RESERVING_STATUSES reside em @features/orders/consts/orders.const.
 *
 * Usado em: features/admin/services/dashboard.service, inventoryList.service, productEdit.service.
 */
export { STOCK_RESERVING_STATUSES } from "@features/orders/consts/orders.const";

export const LOW_STOCK_THRESHOLD = 3;
