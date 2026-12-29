"use client";
/**
 * Component: Breadcrumbs — trilha monospace baseada em pathname para o /admin.
 *
 * Segmenta pathname por "/", traduz via mapa de labels e exibe com separador "›".
 * Último segmento em pink (var(--brand-pink)); anteriores em white/25 clicáveis.
 *
 * Usado em: Topbar.
 */
import { usePathname } from "next/navigation";
import Link from "next/link";

const SEGMENT_LABELS: Record<string, string> = {
  admin: "Admin",
  analytics: "Analytics",
  orders: "Pedidos",
  shipments: "Envios",
  customers: "Clientes",
  products: "Produtos",
  categories: "Categorias",
  inventory: "Estoque",
  reviews: "Avaliações",
  pages: "Páginas",
  home: "Home",
  banners: "Banners",
  stories: "Stories",
  coupons: "Cupons",
  usage: "Uso",
  wishlist: "Wishlist",
  popups: "Pop-ups",
  settings: "Config",
  team: "Equipe",
  logs: "Logs",
  integrations: "Integrações",
  "melhor-envio": "Melhor Envio",
  mercadopago: "Mercado Pago",
  pixels: "Pixels",
  email: "E-mail",
  whatsapp: "WhatsApp",
  new: "Novo",
  edit: "Editar",
};

function toLabel(segment: string): string {
  return (
    SEGMENT_LABELS[segment] ??
    segment.charAt(0).toUpperCase() + segment.slice(1)
  );
}

export function Breadcrumbs() {
  const pathname = usePathname();
  const segments = pathname.split("/").filter(Boolean);

  const crumbs = segments.map((seg, i) => ({
    label: toLabel(seg),
    href: "/" + segments.slice(0, i + 1).join("/"),
    isLast: i === segments.length - 1,
  }));

  return (
    <nav aria-label="breadcrumb" className="flex items-center gap-1 mt-0.5">
      {crumbs.map((crumb, i) => (
        <span key={crumb.href} className="flex items-center gap-1">
          {i > 0 && (
            <span className="font-mono text-[16px] text-white/12 select-none">›</span>
          )}
          {crumb.isLast ? (
            <span className="font-mono text-[16px] uppercase tracking-[0.2em] text-brand-yellow">
              {crumb.label}
            </span>
          ) : (
            <Link
              href={crumb.href}
              className="font-mono text-[16px] uppercase tracking-[0.2em] text-white/25 hover:text-white/50 transition-colors"
            >
              {crumb.label}
            </Link>
          )}
        </span>
      ))}
    </nav>
  );
}
