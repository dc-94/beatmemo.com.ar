"use client";
// src/components/admin/relacionados/PlatosLista.tsx
// Platos/tragos de una sección del Pub, editables desde Contenido. Reemplaza a
// GastronomiaFacetasClient y DestacadosClient (eran casi la misma vista).
import { useMemo, useState } from "react";
import Image from "next/image";
import { EyeOff, Plus, Star } from "lucide-react";
import PubDrawer from "../PubDrawer";
import Button from "@/components/ui/Button";
import { getOptimizedImageUrl } from "@/lib/utils";
import { MAX_DESTACADOS_HOME } from "@/lib/contenido-registro";
import type { Faceta } from "@/lib/validations/pub";
import type { PlatoAdmin } from "@/lib/contenido-relacionado";

interface Props {
  items: PlatoAdmin[];
  categorias: string[];
  /** Sección de /pub (platos) o null para "destacados en el home". */
  faceta: Faceta | null;
  nombre: string;
}

export default function PlatosLista({ items, categorias, faceta, nombre }: Props) {
  const [abierto, setAbierto] = useState(false);
  const [editando, setEditando] = useState<PlatoAdmin | undefined>(undefined);
  const destacados = faceta === null;

  // Estable: el drawer lo tiene en las deps de su reset.
  const inicial = useMemo(() => (destacados ? { destacado_home: true } : { faceta }), [destacados, faceta]);

  // En el home solo entran los primeros N DISPONIBLES (Pub.tsx filtra y corta).
  const visiblesEnHome = useMemo(() => {
    if (!destacados) return null;
    return new Set(items.filter((i) => i.disponible).slice(0, MAX_DESTACADOS_HOME).map((i) => i.id));
  }, [destacados, items]);

  const abrir = (item?: PlatoAdmin) => {
    setEditando(item);
    setAbierto(true);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-neutral-400">
          {items.length} {nombre.toLowerCase()}
          {destacados && (
            <span className="text-neutral-500"> · el home muestra los primeros {MAX_DESTACADOS_HOME} disponibles, por orden</span>
          )}
        </p>
        <Button size="sm" onClick={() => abrir()}>
          <Plus size={16} aria-hidden="true" /> Nuevo
        </Button>
      </div>

      {items.length === 0 ? (
        <p className="text-center py-10 text-sm text-neutral-500 border border-dashed border-neutral-800 rounded-xl">
          Todavía no hay {nombre.toLowerCase()} en esta sección.
        </p>
      ) : (
        <ul className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-2.5">
          {items.map((item, i) => {
            const fueraDelHome = visiblesEnHome !== null && !visiblesEnHome.has(item.id);
            return (
              <li key={item.id}>
                <button
                  type="button"
                  onClick={() => abrir(item)}
                  className={`w-full flex items-center gap-3 p-2 text-left rounded-lg border border-white/10 bg-neutral-900 hover:bg-white/5 transition ${
                    fueraDelHome || !item.disponible ? "opacity-55" : ""
                  }`}
                >
                  <span className="relative w-16 h-16 shrink-0 overflow-hidden rounded-md bg-neutral-800">
                    {item.url_imagen && (
                      <Image src={getOptimizedImageUrl(item.url_imagen, 160, 160)} alt="" fill sizes="64px" className="object-cover" />
                    )}
                    {destacados && (
                      <span className="absolute top-1 left-1 min-w-5 h-5 px-1 grid place-items-center rounded bg-black/75 text-[10px] font-bold text-white">
                        {i + 1}
                      </span>
                    )}
                  </span>
                  <span className="min-w-0 flex-1">
                    {item.categoria && (
                      <span className="block text-[10px] uppercase tracking-wider text-neutral-500 truncate">{item.categoria}</span>
                    )}
                    <span className="block text-sm font-semibold text-white truncate">{item.nombre}</span>
                    {item.faceta === "barra_autor" && !!item.ingredientes?.length && (
                      <span className="block text-xs text-neutral-500 truncate">{item.ingredientes.join(" · ")}</span>
                    )}
                    <span className="mt-1 flex flex-wrap gap-1">
                      {!item.disponible && (
                        <span className="inline-flex items-center gap-1 rounded bg-neutral-800 px-1.5 text-[10px] text-neutral-300">
                          <EyeOff size={10} aria-hidden="true" /> No disponible
                        </span>
                      )}
                      {!destacados && item.destacado_home && (
                        <span className="inline-flex items-center gap-1 rounded bg-amber-500/90 px-1.5 text-[10px] font-bold text-black">
                          <Star size={10} aria-hidden="true" /> Home
                        </span>
                      )}
                      {fueraDelHome && item.disponible && (
                        <span className="rounded bg-neutral-800 px-1.5 text-[10px] text-neutral-300">No entra en el home</span>
                      )}
                    </span>
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      )}

      <PubDrawer
        key={editando?.id ?? "nuevo"}
        categorias={categorias}
        isOpen={abierto}
        onClose={() => {
          setAbierto(false);
          setEditando(undefined);
        }}
        itemToEdit={editando}
        inicial={inicial}
      />
    </div>
  );
}
