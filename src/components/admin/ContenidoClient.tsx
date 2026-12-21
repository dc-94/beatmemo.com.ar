// src/components/admin/ContenidoClient.tsx
"use client";

import { useState } from "react";
import { ChevronDown, ExternalLink } from "lucide-react";
import ContenidoForm, { type SeccionData } from "./ContenidoForm";
import HeroEditor from "./editor/HeroEditor";
import BloqueEditor from "./editor/BloqueEditor";
import { isBloqueClave } from "@/lib/preview/protocol";
import {
  CONTENIDO,
  CLAVES_EN_CONTENIDO,
  GRUPOS_CONTENIDO,
} from "@/lib/contenido-registro";

// Derivado del registro: el orden de las claves dentro de cada grupo es el
// orden en que están declaradas en contenido-registro.ts.
const GRUPOS = GRUPOS_CONTENIDO.map((grupo) => ({
  grupo,
  claves: CLAVES_EN_CONTENIDO.filter((c) => CONTENIDO[c].grupo === grupo),
}));

export default function ContenidoClient({ secciones }: { secciones: SeccionData[] }) {
  const [abierta, setAbierta] = useState<string | null>(null);

  // Index por clave para buscar rápido los datos que llegaron de la DB.
  const porClave = new Map(secciones.map((s) => [s.clave, s]));

  return (
    <div className="space-y-8 max-w-6xl">
      <div>
        <h1 className="text-xl md:text-2xl font-serif text-white">Contenido del Sitio</h1>
        <p className="text-neutral-400 text-sm">
          Editá los textos de cada sección. Los cambios se ven en el sitio al guardar.
        </p>
      </div>

      {GRUPOS.map(({ grupo, claves }) => {
        const disponibles = claves.filter((c) => porClave.has(c));
        if (disponibles.length === 0) return null;

        return (
          <section key={grupo} className="space-y-2">
            <h2 className="text-xs font-bold uppercase tracking-[0.2em] text-neutral-500 px-1">
              {grupo}
            </h2>

            <div className="space-y-2">
              {disponibles.map((clave) => {
                const meta = CONTENIDO[clave];
                const sec = porClave.get(clave)!;
                const expandida = abierta === clave;

                return (
                  <div key={clave} className="border border-white/10 rounded-lg overflow-hidden">
                    <button
                      onClick={() => setAbierta(expandida ? null : clave)}
                      className="w-full flex items-center justify-between gap-3 px-4 py-3.5 bg-neutral-900 hover:bg-neutral-800 transition text-left"
                    >
                      <span className="min-w-0">
                        <span className="block font-semibold text-white text-sm">{meta.nombre}</span>
                        <span className="block text-xs text-neutral-500 truncate">{meta.donde}</span>
                      </span>
                      <ChevronDown
                        size={18}
                        className={`text-neutral-400 shrink-0 transition-transform ${expandida ? "rotate-180" : ""}`}
                      />
                    </button>

                    {expandida && (
                      <div className="p-4 bg-neutral-950 border-t border-white/5 space-y-4">
                        
                        <a  href={meta.ruta}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 text-xs text-neutral-400 hover:text-white transition-colors"
                        >
                          <ExternalLink size={13} /> Ver esta sección en el sitio
                        </a>
                        {clave === "home_hero" ? (
                          <HeroEditor seccion={sec} />
                        ) : isBloqueClave(clave) ? (
                          <BloqueEditor clave={clave} seccion={sec} />
                        ) : (
                          <ContenidoForm seccion={sec} />
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </section>
        );
      })}
    </div>
  );
}