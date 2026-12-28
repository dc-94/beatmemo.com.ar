// src/components/agenda/AgendaTabs.tsx
"use client";

import Link from "next/link";
import type { Mes } from "@/utils/date";

interface Props {
  view: string;
  /** Como datos y no como Date: el celular está 3 h atrás del servidor y leía
   *  el 1 de enero como 31 de diciembre. */
  proximoMes: Mes;
  hayProximos: boolean;
}

export default function AgendaTabs({ view, proximoMes, hayProximos }: Props) {
  const tabs = [
    { key: "past", label: "Anteriores", href: "/agenda?view=past", visible: true },
    { key: "current", label: "Este mes", href: "/agenda?view=current", visible: true },
    {
      key: "next",
      label: proximoMes.nombre,
      href: `/agenda?view=next&mes=${proximoMes.mes}&year=${proximoMes.anio}`,
      visible: hayProximos,
    },
  ];

  return (
    <nav className="max-w-7xl mx-auto px-4 py-8 lg:py-10 w-full">
      <div className="grid grid-cols-3 items-end gap-2 border-b border-brand-gold/30">
        {tabs.map((t) => {
          const activo = view === t.key;
          if (!t.visible) return <span key={t.key} aria-hidden="true" />;

          return (
            <Link
              key={t.key}
              href={t.href}
              scroll={false}
              aria-current={activo ? "page" : undefined}
              className={`text-center font-serif first-letter:uppercase leading-tight truncate pt-3 pb-3 transition-all duration-300 ${
                activo
                  ? "text-xl sm:text-3xl lg:text-4xl text-brand-white-100"
                  : "text-base sm:text-lg text-brand-white-300 hover:text-gold-claro"
              }`}
            >
              {t.label}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}