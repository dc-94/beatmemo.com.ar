// src/components/eventos/ArchivoEventos.tsx

"use client";

import { useState } from "react";
import Image from "next/image";
import { ChevronDown } from "lucide-react";
import { getOptimizedImageUrl } from "@/lib/utils";
import { getTema, type Superficie } from "@/lib/evento-tema";
import type { PublicEvent } from "@/lib/shows-data";
import { nombreEvento, tieneTitulo } from "@/lib/evento-texto";
import { fechaEvento, hoyAR } from "@/utils/date";

interface EventoConTema extends PublicEvent {
  estilo_tema?: string | null;
}

interface Props {
  eventos: EventoConTema[];
  superficie?: Superficie;
  onEventoClick: (evento: EventoConTema) => void;
}

// Agrupa por "YYYY-MM" y arma el label legible del mes.
function agruparPorMes(eventos: EventoConTema[]) {
  const claveActual = hoyAR().slice(0, 7);

  const grupos: Record<string, { label: string; eventos: EventoConTema[] }> = {};
  for (const ev of eventos) {
    const [y, m] = ev.fecha.split("-");
    const clave = `${y}-${m}`;
    if (!grupos[clave]) {
      const fecha = new Date(Number(y), Number(m) - 1, 1);
      // Si es el mes en curso, "Este mes"; si no, el nombre del mes.
      const label = clave === claveActual
        ? "Este mes"
        : fecha.toLocaleDateString("es-AR", { month: "long", year: "numeric" });
      grupos[clave] = { label, eventos: [] };
    }
    grupos[clave].eventos.push(ev);
  }
  return Object.entries(grupos).sort((a, b) => b[0].localeCompare(a[0]));
}

export default function ArchivoEventos({ eventos, superficie = "dark", onEventoClick }: Props) {
  const grupos = agruparPorMes(eventos);
  // El mes más reciente (primero del array ordenado) arranca abierto.
  const [abiertos, setAbiertos] = useState<Set<string>>(new Set(grupos.length ? [grupos[0][0]] : []));

  const toggle = (clave: string) => {
    setAbiertos((prev) => {
      const next = new Set(prev);
      if (!next.delete(clave)) next.add(clave);
      return next;
    });
  };

  const dark = superficie === "dark";

  if (eventos.length === 0) return null;

  return (
    <div className="space-y-3">
      {grupos.map(([clave, { label, eventos: evs }]) => {
        const abierto = abiertos.has(clave);
        return (
          <div key={clave} className={`border ${dark ? "border-white/10" : "border-black/10"}`}>
            {/* Cabecera del mes: click para abrir/cerrar */}
            <button
              type="button"
              aria-expanded={abierto}
              onClick={() => toggle(clave)}
              className={`w-full flex items-center justify-between px-4 py-3 ${dark ? "hover:bg-white/5" : "hover:bg-black/5"} transition-colors`}
            >
              <span className="flex items-baseline gap-3">
                <span className={`font-serif text-xl first-letter:uppercase ${dark ? "text-white" : "text-neutral-900"}`}>{label}</span>
                <span className={`text-base ${dark ? "text-neutral-400" : "text-neutral-600"}`}>
                  {evs.length} evento{evs.length !== 1 ? "s" : ""}
                </span>
              </span>
              <ChevronDown size={18} className={`text-neutral-500 transition-transform ${abierto ? "rotate-180" : ""}`} />
            </button>

            {/* Filas del mes, 2 columnas en md */}
            {abierto && (
              <div className={`grid grid-cols-1 md:grid-cols-2 gap-px ${dark ? "bg-white/5" : "bg-black/5"}`}>
                {evs.map((ev) => {
                  const tema = getTema(ev.estilo_tema, superficie);
                  const fecha = fechaEvento(ev.fecha, ev.hora);
                  const dia = fecha.toLocaleDateString("es-AR", { day: "numeric", timeZone: "America/Argentina/Buenos_Aires" });
                  const diaSem = fecha.toLocaleDateString("es-AR", { weekday: "short", timeZone: "America/Argentina/Buenos_Aires" });
                  return (
                    <button
                      key={ev.id}
                      onClick={() => onEventoClick(ev)}
                      className={`flex items-center gap-3 p-3 text-left ${dark ? "bg-[#141414] hover:bg-[#1c1c1c]" : "bg-white hover:bg-neutral-50"} transition-colors`}
                    >
                      <div className="text-center shrink-0 w-11">
                        <span className={`block text-2xl leading-none ${dark ? "text-neutral-300" : "text-neutral-700"}`}>{dia}</span>
                        <span className={`text-sm ${dark ? "text-neutral-400" : "text-neutral-600"}`}>{diaSem}</span>
                      </div>
                      <div className="relative w-16 h-11 shrink-0 bg-neutral-800 rounded-sm overflow-hidden">
                        {ev.url_imagen && (
                          <Image src={getOptimizedImageUrl(ev.url_imagen, 128, 88)} alt="" fill className="object-cover" sizes="64px" />
                        )}
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className={`font-serif text-base leading-snug line-clamp-2 ${dark ? "text-white" : "text-neutral-900"}`}>{nombreEvento(ev)}</p>
                        {tieneTitulo(ev) && ev.ciclos?.nombre && <p className={`text-sm truncate ${tema.ciclo}`}>{ev.ciclos.nombre}</p>}
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
