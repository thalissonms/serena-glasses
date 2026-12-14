/**
 * Component: OrderItemsCard — tabela de itens e resumo de totais do pedido no detalhe admin.
 */
import { Package } from "lucide-react";
import {
  fmtOrderPrice,
  OrderSectionCard,
} from "@features/admin/components/orders/OrderDetailPrimitives";
import type {
  OrderDetailItem,
  OrderDetailOrder,
} from "@features/admin/types/order/orderDetail.types";

interface Props {
  order: OrderDetailOrder;
  items: OrderDetailItem[];
}

export function OrderItemsCard({ order, items }: Props) {
  const itemsTotal = items.reduce((sum, i) => sum + i.price * i.quantity, 0);

  return (
    <OrderSectionCard title="Itens do Pedido" icon={<Package size={15} />}>
      <div className="overflow-x-auto -mx-1">
        <table className="w-full border-collapse">
          <thead>
            <tr className="border-b border-white/5">
              {["Produto", "Cor", "Qtd", "Preço unit.", "Subtotal"].map((h) => (
                <th
                  key={h}
                  className="py-2 px-2 font-mono text-[10px] uppercase tracking-[0.2em] text-white/20 font-normal text-left first:pl-0 last:pr-0 last:text-right"
                >
                  {`// ${h}`}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {items.map((item) => (
              <tr key={item.id} className="border-b border-white/4 hover:bg-white/2 transition-colors">
                <td className="py-3 pl-0 px-2">
                  <span className="font-poppins text-[14px] text-white/70">{item.product_name}</span>
                </td>
                <td className="py-3 px-2">
                  {item.color || item.color_label ? (
                    <span className="inline-flex items-center gap-1.5">
                      {item.color && (
                        <span
                          className="w-3 h-3 border border-white/10 shrink-0"
                          style={{ backgroundColor: item.color }}
                        />
                      )}
                      <span className="font-mono text-[11px] text-white/30">
                        {`// ${item.color_label ?? item.color}`}
                      </span>
                    </span>
                  ) : (
                    <span className="font-mono text-[11px] text-white/15">{"// —"}</span>
                  )}
                </td>
                <td className="py-3 px-2">
                  <span className="font-mono text-[13px] text-white/50 tabular-nums">
                    ×{item.quantity}
                  </span>
                </td>
                <td className="py-3 px-2">
                  <span className="font-mono text-[13px] text-white/50 tabular-nums">
                    {fmtOrderPrice(item.price)}
                  </span>
                </td>
                <td className="py-3 pr-0 px-2 text-right">
                  <span className="font-mono text-[14px] text-white/80 font-bold tabular-nums">
                    {fmtOrderPrice(item.price * item.quantity)}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="mt-4 pt-4 border-t border-white/6 flex flex-col gap-1.5 max-w-[260px] ml-auto">
        <div className="flex justify-between gap-4">
          <span className="font-mono text-[11px] uppercase tracking-[0.15em] text-white/20">
            {"// Subtotal"}
          </span>
          <span className="font-mono text-[13px] text-white/40 tabular-nums">
            {fmtOrderPrice(itemsTotal)}
          </span>
        </div>
        {(order.shipping ?? 0) > 0 && (
          <div className="flex justify-between gap-4">
            <span className="font-mono text-[11px] uppercase tracking-[0.15em] text-white/20">
              {"// Frete"}
            </span>
            <span className="font-mono text-[13px] text-white/40 tabular-nums">
              +{fmtOrderPrice(order.shipping)}
            </span>
          </div>
        )}
        {order.discount > 0 && (
          <div className="flex justify-between gap-4">
            <span className="font-mono text-[11px] uppercase tracking-[0.15em] text-brand-pink/40">
              {`// Desconto${order.coupon_code ? ` (${order.coupon_code})` : ""}`}
            </span>
            <span className="font-mono text-[13px] text-brand-pink/60 tabular-nums">
              −{fmtOrderPrice(order.discount)}
            </span>
          </div>
        )}
        <div className="flex justify-between gap-4 pt-2 border-t border-white/6">
          <span className="font-mono text-[12px] uppercase tracking-[0.2em] text-white/50 font-bold">
            {"// Total"}
          </span>
          <span className="font-mono text-[17px] text-white font-bold tabular-nums">
            {fmtOrderPrice(order.total)}
          </span>
        </div>
      </div>
    </OrderSectionCard>
  );
}
