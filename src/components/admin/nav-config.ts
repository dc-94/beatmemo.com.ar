import type { ComponentType } from "react";
import {
  Calendar, LayoutDashboard, FileText, Megaphone, ShieldAlert, Headphones,
  AlertTriangle, LayoutTemplate, Images, Star, UtensilsCrossed, Wine, Settings, UserCog,
  Glasses, Landmark,
} from "lucide-react";

type Icon = ComponentType<{ size?: number; className?: string }>;

export type NavSubItem = {
  name: string; href: string; icon: Icon;
  badge?: boolean; superadminOnly?: boolean;
};
export type NavItem = {
  name: string; href: string; icon: Icon;
  badge?: boolean; subItems?: NavSubItem[]; superadminOnly?: boolean;
  /** El espejo del editor necesita pantalla grande: en móvil se muestra con aviso. */
  desktopOnly?: boolean;
  /** Etiqueta corta para la barra inferior móvil. */
  short?: string;
};

// Fuente única de la navegación del admin. Sidebar (desktop) y BottomNav (móvil) la consumen.
// Orden por frecuencia de uso: lo diario arriba, lo esporádico (config/sistema) abajo.
export const ADMIN_NAV: NavItem[] = [
  { name: "Dashboard", short: "Inicio", href: "/admin", icon: LayoutDashboard },
  {
    name: "Editor visual", href: "/admin/contenido", icon: LayoutTemplate, desktopOnly: true,
    // Fase 1: las pantallas actuales. En la Fase 5 se funden en un solo editor con espejo.
    subItems: [
      { name: "Contenido (heros)", href: "/admin/contenido", icon: LayoutTemplate },
      { name: "Nuestro espacio", href: "/admin/pub/espacio", icon: Images },
      { name: "Destacado home", href: "/admin/pub/destacados", icon: Star },
      { name: "Whiskies", href: "/admin/pub/whiskies", icon: Wine },
      { name: "Gastronomía", href: "/admin/pub/gastronomia", icon: UtensilsCrossed },
      { name: "Museo (galería)", href: "/admin/museo", icon: Landmark },
    ],
  },
  { name: "Menú QR", short: "Menú QR", href: "/admin/menus", icon: FileText },
  { name: "Agenda", short: "Agenda", href: "/admin/shows", icon: Calendar },
  { name: "Promociones", short: "Promos", href: "/admin/promociones", icon: Megaphone },
  // ── Rooftop entra ACÁ al mergear feat/rooftop-crud: ──
    { name: "Rooftop", href: "/admin/rooftop", icon: Glasses, desktopOnly: true },
  //   subItems: [ /* hero, galería, marcas, servicios, tipos de evento + su contenido fijo */ ],
  // },
  { name: "Audioguía", href: "/admin/audioguia", icon: Headphones },
  { name: "Configuración de página", href: "/admin/config", icon: Settings },
  {
    name: "Sistema", href: "/admin/logs", icon: ShieldAlert,
    subItems: [
      { name: "Auditoría", href: "/admin/logs", icon: ShieldAlert },
      { name: "Errores", href: "/admin/errores", icon: AlertTriangle, badge: true },
      { name: "Usuarios", href: "/admin/usuarios", icon: UserCog, superadminOnly: true },
    ],
  },
];

/** Los fijos de la barra inferior móvil. El resto entra por "Más". */
export const BOTTOM_PRIMARY_HREFS = ["/admin", "/admin/shows", "/admin/menus", "/admin/promociones"] as const;

/** Filtra por rol en ambos niveles (ítems y subítems superadmin). */
export function navParaRol(role: string): NavItem[] {
  const isSuper = role === "SUPERADMIN";
  return ADMIN_NAV
    .filter((n) => !n.superadminOnly || isSuper)
    .map((n) =>
      n.subItems ? { ...n, subItems: n.subItems.filter((s) => !s.superadminOnly || isSuper) } : n
    );
}

/** Activo exacto para el Dashboard, por prefijo para el resto. */
export function isNavActive(pathname: string, href: string): boolean {
  return href === "/admin" ? pathname === "/admin" : pathname.startsWith(href);
}

/** ¿Algún subítem del grupo coincide con la ruta actual? */
export function grupoActivo(pathname: string, item: NavItem): boolean {
  return item.subItems?.some((s) => isNavActive(pathname, s.href)) ?? isNavActive(pathname, item.href);
}
