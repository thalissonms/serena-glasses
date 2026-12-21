/**
 * Configuração dos grupos e itens de navegação da sidebar administrativa e helper de estado ativo.
 */
import {
  BarChart2,
  Bell,
  Bookmark,
  BookOpen,
  ClipboardList,
  CreditCard,
  Database,
  DollarSign,
  FileText,
  FolderTree,
  Globe,
  Heart,
  Layers,
  LayoutDashboard,
  LayoutGrid,
  Mail,
  Megaphone,
  MousePointerClick,
  Package,
  PackageSearch,
  Percent,
  PlaySquare,
  RotateCcw,
  Search,
  Settings,
  ShieldCheck,
  ShoppingBag,
  ShoppingCart,
  Star,
  Tag,
  TrendingUp,
  Truck,
  UserCheck,
  Users,
  Warehouse,
  Zap,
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
      { href: "/admin/analytics", label: "Analytics", icon: TrendingUp, scaffold: true },
    ],
  },
  {
    id: "catalog",
    label: "Catalog",
    items: [
      { href: "/admin/products", label: "Produtos", icon: Package },
      { href: "/admin/categories", label: "Categorias", icon: FolderTree },
      { href: "/admin/reviews", label: "Avaliações", icon: Star },
      { href: "/admin/variants", label: "Variantes", icon: Layers, scaffold: true },
      { href: "/admin/inventory", label: "Inventário", icon: Warehouse, scaffold: true },
      { href: "/admin/collections", label: "Coleções", icon: LayoutGrid, scaffold: true },
      { href: "/admin/import", label: "Import / Export", icon: PackageSearch, scaffold: true },
    ],
  },
  {
    id: "sales",
    label: "Sales",
    items: [
      { href: "/admin/orders", label: "Pedidos", icon: ShoppingBag },
      { href: "/admin/payments", label: "Pagamentos", icon: CreditCard, scaffold: true },
      { href: "/admin/refunds", label: "Reembolsos", icon: RotateCcw, scaffold: true },
      { href: "/admin/carts", label: "Carrinhos Aband.", icon: ShoppingCart, scaffold: true },
      { href: "/admin/shipments", label: "Rastreamento", icon: Truck, scaffold: true },
      { href: "/admin/reports", label: "Relatórios", icon: BarChart2, scaffold: true },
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
      { href: "/admin/popups", label: "Pop-ups", icon: MousePointerClick, scaffold: true },
      { href: "/admin/email", label: "E-mail Mktg", icon: Mail, scaffold: true },
      { href: "/admin/push", label: "Notif. Push", icon: Bell, scaffold: true },
      { href: "/admin/emails", label: "Templates Email", icon: Mail, scaffold: true },
    ],
  },
  {
    id: "content",
    label: "Content",
    items: [
      { href: "/admin/pages", label: "Páginas", icon: FileText, scaffold: true },
      { href: "/admin/media", label: "Mídia", icon: LayoutGrid, scaffold: true },
      { href: "/admin/blog", label: "Blog", icon: BookOpen, scaffold: true },
      { href: "/admin/seo", label: "SEO", icon: Search, scaffold: true },
    ],
  },
  {
    id: "customers",
    label: "Customers",
    items: [
      { href: "/admin/customers", label: "Clientes", icon: Users },
      { href: "/admin/groups", label: "Grupos", icon: UserCheck, scaffold: true },
      { href: "/admin/wishlist", label: "Wishlists", icon: Heart, scaffold: true },
      { href: "/admin/segments", label: "Segmentos", icon: Bookmark, scaffold: true },
    ],
  },
  {
    id: "operations",
    label: "Operations",
    items: [
      { href: "/admin/settings", label: "Configurações", icon: Settings },
      { href: "/admin/shipping-zones", label: "Zonas Frete", icon: Truck, scaffold: true },
      { href: "/admin/taxes", label: "Impostos", icon: Percent, scaffold: true },
      { href: "/admin/team", label: "Equipe Admin", icon: ShieldCheck, scaffold: true },
      { href: "/admin/logs", label: "Logs de Erro", icon: FileText, scaffold: true },
      { href: "/admin/audit", label: "Auditoria", icon: ClipboardList, scaffold: true },
      { href: "/admin/data", label: "Dados / Backup", icon: Database, scaffold: true },
    ],
  },
  {
    id: "integrations",
    label: "Integrations",
    items: [
      { href: "/admin/integrations/melhor-envio", label: "Melhor Envio", icon: Truck, scaffold: true },
      { href: "/admin/integrations/mercadopago", label: "Mercado Pago", icon: DollarSign, scaffold: true },
      { href: "/admin/integrations/meta", label: "Meta Pixel", icon: Globe, scaffold: true },
      { href: "/admin/integrations/tiktok", label: "TikTok Pixel", icon: Globe, scaffold: true },
      { href: "/admin/integrations/webhooks", label: "Webhooks", icon: Zap, scaffold: true },
      { href: "/admin/integrations/bling", label: "Bling ERP", icon: Zap, scaffold: true },
    ],
  },
];

export function isAdminNavActive(pathname: string, item: NavItem): boolean {
  if (item.exact) return pathname === item.href;
  if (item.excludePrefixes?.some((prefix) => pathname.startsWith(prefix))) return false;
  return pathname === item.href || pathname.startsWith(`${item.href}/`);
}
