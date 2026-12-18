"use client";
import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { LogOut, ChevronDown } from "lucide-react";
import { navParaRol, isNavActive, grupoActivo } from "./nav-config";

export default function Sidebar({ erroresAbiertos = 0, role = "CM" }: { erroresAbiertos?: number; role?: string }) {
  const nav = navParaRol(role);
  const pathname = usePathname();
  const router = useRouter();

  // Arranca abierto el desplegable que contiene la ruta activa.
  const [open, setOpen] = useState<Record<string, boolean>>(() =>
    Object.fromEntries(nav.filter((n) => n.subItems && grupoActivo(pathname, n)).map((n) => [n.name, true]))
  );
  const toggle = (name: string) => setOpen((o) => ({ ...o, [name]: !o[name] }));

  const handleLogout = async () => {
    await createClient().auth.signOut();
    router.push("/admin/login");
    router.refresh();
  };

  return (
    <nav className="flex flex-col h-full p-4">
      <div className="mb-8 px-2 shrink-0">
        <h1 className="text-xl font-bold tracking-tight text-white">BEATMEMO</h1>
        <p className="text-xs text-neutral-500">Panel de Control</p>
      </div>

      <div className="flex-1 space-y-1 overflow-y-auto min-h-0">
        {nav.map((link) => {
          const Icon = link.icon;

          if (link.subItems) {
            const isOpen = !!open[link.name];
            const childActive = grupoActivo(pathname, link);
            const childBadge = link.subItems.some((s) => s.badge) && erroresAbiertos > 0;
            const panelId = `nav-${link.href.replaceAll("/", "-")}`;
            return (
              <div key={link.name}>
                <button
                  type="button"
                  onClick={() => toggle(link.name)}
                  aria-expanded={isOpen}
                  aria-controls={panelId}
                  className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg transition-colors ${
                    childActive ? "text-white" : "text-neutral-400 hover:text-white hover:bg-white/5"
                  }`}
                >
                  <Icon size={18} />
                  <span className="flex-1 text-left">{link.name}</span>
                  {childBadge && !isOpen && (
                    <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse" aria-label="Hay errores abiertos" />
                  )}
                  <ChevronDown size={16} className={`transition-transform ${isOpen ? "rotate-180" : ""}`} />
                </button>

                {isOpen && (
                  <div id={panelId} className="ml-4 mt-1 space-y-1 border-l border-white/10 pl-3">
                    {link.subItems.map((sub) => {
                      const SubIcon = sub.icon;
                      const subActive = isNavActive(pathname, sub.href);
                      return (
                        <Link
                          key={sub.href + sub.name}
                          href={sub.href}
                          aria-current={subActive ? "page" : undefined}
                          className={`flex items-center gap-2.5 px-3 py-1.5 rounded-lg text-sm transition-colors ${
                            subActive ? "bg-white/10 text-white" : "text-neutral-400 hover:text-white hover:bg-white/5"
                          }`}
                        >
                          <SubIcon size={15} />
                          <span className="flex-1">{sub.name}</span>
                          {sub.badge && erroresAbiertos > 0 && (
                            <span className="bg-red-500 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full min-w-[18px] text-center">
                              {erroresAbiertos}
                            </span>
                          )}
                        </Link>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          }

          const active = isNavActive(pathname, link.href);
          return (
            <Link
              key={link.href}
              href={link.href}
              aria-current={active ? "page" : undefined}
              className={`flex items-center gap-3 px-3 py-2 rounded-lg transition-colors ${
                active ? "bg-white/10 text-white" : "text-neutral-400 hover:text-white hover:bg-white/5"
              }`}
            >
              <Icon size={18} />
              <span className="flex-1">{link.name}</span>
            </Link>
          );
        })}
      </div>

      <button
        type="button"
        onClick={handleLogout}
        className="flex items-center gap-3 px-3 py-2 text-neutral-400 hover:text-red-400 transition-colors mt-4 border-t border-white/5 pt-4 shrink-0"
      >
        <LogOut size={18} />
        Cerrar Sesión
      </button>
    </nav>
  );
}
