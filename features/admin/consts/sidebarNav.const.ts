/**
 * Const: sidebarNav — árvore final de navegação do admin (6 grupos, 24 itens reais).
 *
 * Centraliza rotas ativas sem placeholders nem `scaffold`, além do helper de estado ativo
 * para destacar o link corrente na barra lateral.
 *
 * Usado em: features/admin/components/layout/Sidebar.tsx.
 */
import {
  CreditCard,
  FileText,
  FolderTree,
  Heart,
  LayoutDashboard,
  Mail,
  Megaphone,
  MessageCircle,
  MousePointerClick,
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
    label: "Visão Geral",
    items: [
      { href: "/admin", label: "Dashboard", icon: LayoutDashboard, exact: true },
      { href: "/admin/analytics", label: "Analytics", icon: TrendingUp },
    ],
  },
  {
    id: "sales",
    label: "Vendas",
    items: [
      { href: "/admin/orders", label: "Pedidos", icon: ShoppingBag },
      { href: "/admin/shipments", label: "Envios & Rastreio", icon: Truck },
      { href: "/admin/customers", label: "Clientes", icon: Users },
    ],
  },
  {
    id: "catalog",
    label: "Catálogo",
    items: [
      { href: "/admin/products", label: "Produtos", icon: Package },
      { href: "/admin/categories", label: "Categorias", icon: FolderTree },
      { href: "/admin/inventory", label: "Inventário", icon: Warehouse },
      { href: "/admin/reviews", label: "Avaliações", icon: Star },
    ],
  },
  {
    id: "marketing",
    label: "Marketing & Loja",
    items: [
      { href: "/admin/pages/home", label: "Seções da Home", icon: FileText },
      { href: "/admin/banners", label: "Banners & Destaque", icon: Megaphone },
      { href: "/admin/stories", label: "Stories", icon: PlaySquare },
      { href: "/admin/popups", label: "Pop-up de Captura", icon: MousePointerClick },
      {
        href: "/admin/coupons",
        label: "Cupons",
        icon: Tag,
        excludePrefixes: ["/admin/coupons/usage"],
      },
      { href: "/admin/coupons/usage", label: "Uso de Cupons", icon: Percent, exact: true },
      { href: "/admin/wishlist", label: "Wishlists", icon: Heart },
    ],
  },
  {
    id: "integrations",
    label: "Integrações",
    items: [
      { href: "/admin/integrations/melhor-envio", label: "Melhor Envio", icon: Truck },
      { href: "/admin/integrations/mercadopago", label: "Mercado Pago", icon: CreditCard },
      { href: "/admin/integrations/pixels", label: "Pixels & Analytics", icon: Zap },
      { href: "/admin/integrations/email", label: "E-mail (Resend)", icon: Mail },
      { href: "/admin/integrations/whatsapp", label: "WhatsApp", icon: MessageCircle },
    ],
  },
  {
    id: "system",
    label: "Sistema",
    items: [
      { href: "/admin/settings", label: "Configurações", icon: Settings },
      { href: "/admin/team", label: "Equipe & Acesso", icon: ShieldCheck },
      { href: "/admin/logs", label: "Logs de Erro", icon: FileText },
    ],
  },
];

export function isAdminNavActive(pathname: string, item: NavItem): boolean {
  if (item.exact) return pathname === item.href;
  if (item.excludePrefixes?.some((prefix) => pathname.startsWith(prefix))) return false;
  return pathname === item.href || pathname.startsWith(`${item.href}/`);
}
