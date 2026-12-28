// src/components/admin/BottomNav.tsx
"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { LogOut, MoreHorizontal, Monitor, X } from "lucide-react";
import { navParaRol, isNavActive, grupoActivo, BOTTOM_PRIMARY_HREFS, type NavItem } from "./nav-config";

const PRIMARY = new Set<string>(BOTTOM_PRIMARY_HREFS);

export default function BottomNav({ erroresAbiertos = 0, role = "CM" }: { erroresAbiertos?: number; role?: string }) {
  const nav = navParaRol(role);
  const pathname = usePathname();
  const router = useRouter();
  // Guardamos en qué ruta se abrió la hoja: al navegar deja de coincidir y se cierra sola
  // (sin setState dentro de un effect).
  const [abiertaEn, setAbiertaEn] = useState<string | null>(null);
  const masOpen = abiertaEn === pathname;
  const setMasOpen = (v: boolean) => setAbiertaEn(v ? pathname : null);

  const primarios = BOTTOM_PRIMARY_HREFS
    .map((href) => nav.find((n) => n.href === href))
    .filter((n): n is NavItem => !!n);
  const resto = nav.filter((n) => !PRIMARY.has(n.href));

  const masActivo = resto.some((n) => grupoActivo(pathname, n));
  const hayErrores = erroresAbiertos > 0;

  // Grupo actual con subítems → sub-barra contextual de chips.
  const grupoActual = nav.find((n) => n.subItems && grupoActivo(pathname, n));

  // Escape cierra; bloquear el scroll del fondo mientras está abierta.
  useEffect(() => {
    if (!masOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setAbiertaEn(null);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [masOpen]);

  const handleLogout = async () => {
    await createClient().auth.signOut();
    router.push("/admin/login");
    router.refresh();
  };

  return (
    <div className="flex flex-col">
      {/* Sub-barra contextual del grupo actual (Editor visual / Sistema) */}
      {grupoActual?.subItems && (
        <div className="flex gap-1.5 overflow-x-auto px-3 py-2 border-b border-white/10 bg-neutral-950/95 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {grupoActual.subItems.map((sub) => {
            const SubIcon = sub.icon;
            const active = isNavActive(pathname, sub.href);
            return (
              <Link
                key={sub.href + sub.name}
                href={sub.href}
                aria-current={active ? "page" : undefined}
                className={`flex-none flex min-h-11 items-center gap-1.5 px-3.5 rounded-full text-sm whitespace-nowrap transition-colors ${
                  active ? "bg-white/15 text-white" : "text-neutral-400"
                }`}
              >
                <SubIcon size={13} />
                {sub.name}
              </Link>
            );
          })}
        </div>
      )}

      {/* Barra principal: 4 fijos + Más */}
      <div className="grid grid-cols-5 h-14">
        {primarios.map((link) => {
          const Icon = link.icon;
          const active = isNavActive(pathname, link.href);
          return (
            <Link
              key={link.href}
              href={link.href}
              aria-current={active ? "page" : undefined}
              className={`flex flex-col items-center justify-center gap-0.5 relative transition-colors ${
                active ? "text-white" : "text-neutral-500"
              }`}
            >
              <Icon size={18} />
              <span className="text-[10px] font-medium leading-none">{link.short ?? link.name}</span>
              {active && <span className="absolute bottom-0 left-1/2 -translate-x-1/2 w-7 h-0.5 rounded-full bg-white" />}
            </Link>
          );
        })}
        <button
          type="button"
          onClick={() => setMasOpen(true)}
          aria-haspopup="dialog"
          aria-expanded={masOpen}
          className={`flex flex-col items-center justify-center gap-0.5 relative transition-colors ${
            masActivo ? "text-white" : "text-neutral-500"
          }`}
        >
          <MoreHorizontal size={18} />
          <span className="text-[10px] font-medium leading-none">Más</span>
          {hayErrores && (
            <span className="absolute top-2 right-[calc(50%-14px)] w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse" aria-label="Hay errores abiertos" />
          )}
          {masActivo && <span className="absolute bottom-0 left-1/2 -translate-x-1/2 w-7 h-0.5 rounded-full bg-white" />}
        </button>
      </div>

      {/* Hoja "Más": portal a <body>, porque el backdrop-blur del <nav> padre
          vuelve "fixed" relativo a la barra y la hoja quedaría recortada. */}
      {masOpen && createPortal(
        <div className="fixed inset-0 z-[60]" role="dialog" aria-modal="true" aria-label="Más secciones">
          <button
            type="button"
            aria-label="Cerrar"
            onClick={() => setMasOpen(false)}
            className="absolute inset-0 bg-black/70 backdrop-blur-sm"
          />
          <div className="absolute bottom-0 left-0 right-0 max-h-[80dvh] overflow-y-auto rounded-t-2xl border-t border-white/10 bg-neutral-950 pb-[max(1rem,env(safe-area-inset-bottom))]">
            <div className="sticky top-0 flex items-center justify-between px-5 py-4 bg-neutral-950 border-b border-white/5">
              <p className="text-sm font-semibold text-white">Más secciones</p>
              <button type="button" onClick={() => setMasOpen(false)} aria-label="Cerrar" className="toque p-1 text-neutral-400">
                <X size={18} />
              </button>
            </div>

            <ul className="px-3 py-3 space-y-4">
              {resto.map((item) => {
                const Icon = item.icon;
                if (item.subItems) {
                  return (
                    <li key={item.name}>
                      <p className="flex items-center gap-2 px-2 pb-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-neutral-500">
                        <Icon size={13} />
                        {item.name}
                        {item.desktopOnly && (
                          <span className="ml-auto flex items-center gap-1 normal-case tracking-normal font-normal text-amber-400/90">
                            <Monitor size={12} /> Mejor en computadora
                          </span>
                        )}
                      </p>
                      <ul className="space-y-0.5">
                        {item.subItems.map((sub) => {
                          const SubIcon = sub.icon;
                          const active = isNavActive(pathname, sub.href);
                          return (
                            <li key={sub.href + sub.name}>
                              <Link
                                href={sub.href}
                                aria-current={active ? "page" : undefined}
                                className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm ${
                                  active ? "bg-white/10 text-white" : "text-neutral-300"
                                }`}
                              >
                                <SubIcon size={16} />
                                <span className="flex-1">{sub.name}</span>
                                {sub.badge && hayErrores && (
                                  <span className="bg-red-500 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full min-w-[18px] text-center">
                                    {erroresAbiertos}
                                  </span>
                                )}
                              </Link>
                            </li>
                          );
                        })}
                      </ul>
                    </li>
                  );
                }
                const active = isNavActive(pathname, item.href);
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      aria-current={active ? "page" : undefined}
                      className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm ${
                        active ? "bg-white/10 text-white" : "text-neutral-300"
                      }`}
                    >
                      <Icon size={16} />
                      {item.name}
                    </Link>
                  </li>
                );
              })}
              <li className="border-t border-white/5 pt-3">
                <button
                  type="button"
                  onClick={handleLogout}
                  className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-red-400"
                >
                  <LogOut size={16} />
                  Cerrar sesión
                </button>
              </li>
            </ul>
          </div>
        </div>,
        document.body
      )}
    </div>
  );
}
