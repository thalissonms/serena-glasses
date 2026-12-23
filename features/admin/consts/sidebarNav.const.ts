/**
 * Const: sidebarNav — grupos, itens de navegação da sidebar admin e helper de estado ativo.
 *
 * Lista apenas rotas existentes enquanto a Wave 2 finaliza a árvore de integrações e marketing.
 *
 * Usado em: Sidebar.
 */
import {
  FileText,
  FolderTree,
  Heart,
  LayoutDashboard,
  Megaphone,
  Package,
  Percent,
  PlaySquare,
  Settings,
  ShieldCheck,
  ShoppingBag,
  Star,
  Tag,
  TrendingUp,
  Truck,
  Users,
  Warehouse,
  type LucideIcon,
} from "lucide-react";

export interface NavItem {
  href: string;
  label: string;
  icon: LucideIcon;
  exact?: boolean;
  excludePrefixes?: string[];
  scaffold?: boolean;
}

export interface NavGroup {
  id: string;
  label: string;
  items: NavItem[];
}

export const ADMIN_NAV_GROUPS: NavGroup[] = [
  {
    id: "overview",
    label: "Overview",
    items: [
      { href: "/admin", label: "Dashboard", icon: LayoutDashboard, exact: true },
      { href: "/admin/analytics", label: "Analytics", icon: TrendingUp },
    ],
  },
  {
    id: "catalog",
    label: "Catalog",
    items: [
      { href: "/admin/products", label: "Produtos", icon: Package },
      { href: "/admin/categories", label: "Categorias", icon: FolderTree },
      { href: "/admin/inventory", label: "Inventário", icon: Warehouse },
      { href: "/admin/reviews", label: "Avaliações", icon: Star },
    ],
  },
  {
    id: "sales",
    label: "Sales",
    items: [
      { href: "/admin/orders", label: "Pedidos", icon: ShoppingBag },
      { href: "/admin/shipments", label: "Rastreamento", icon: Truck },
    ],
  },
  {
    id: "marketing",
    label: "Marketing",
    items: [
      {
        href: "/admin/coupons",
        label: "Cupons",
        icon: Tag,
        excludePrefixes: ["/admin/coupons/usage"],
      },
      { href: "/admin/coupons/usage", label: "Uso de Cupons", icon: Percent, exact: true },
      { href: "/admin/banners", label: "Banners", icon: Megaphone },
      { href: "/admin/stories", label: "Stories", icon: PlaySquare },
    ],
  },
  {
    id: "content",
    label: "Content",
    items: [
      { href: "/admin/pages/home", label: "Páginas", icon: FileText },
    ],
  },
  {
    id: "customers",
    label: "Customers",
    items: [
      { href: "/admin/customers", label: "Clientes", icon: Users },
      { href: "/admin/wishlist", label: "Wishlists", icon: Heart },
    ],
  },
  {
    id: "operations",
    label: "Operations",
    items: [
      { href: "/admin/settings", label: "Configurações", icon: Settings },
      { href: "/admin/team", label: "Equipe Admin", icon: ShieldCheck },
      { href: "/admin/logs", label: "Logs de Erro", icon: FileText },
    ],
  },
];

export function isAdminNavActive(pathname: string, item: NavItem): boolean {
  if (item.exact) return pathname === item.href;
  if (item.excludePrefixes?.some((prefix) => pathname.startsWith(prefix))) return false;
  return pathname === item.href || pathname.startsWith(`${item.href}/`);
}
