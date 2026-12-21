"use client";
// src/components/admin/relacionados/WhiskiesLista.tsx
// Etiquetas de la colección de whisky, editables desde Contenido.
import { useState } from "react";
import { EyeOff, Plus } from "lucide-react";
import WhiskyDrawer from "../WhiskyDrawer";
import Button from "@/components/ui/Button";
import { COLECCIONES, COLECCION_LABEL, type Coleccion } from "@/lib/validations/whiskies";
import type { WhiskyAdmin } from "@/lib/contenido-relacionado";

export default function WhiskiesLista({ whiskies }: { whiskies: WhiskyAdmin[] }) {
  const [abierto, setAbierto] = useState(false);
  const [editando, setEditando] = useState<WhiskyAdmin | undefined>(undefined);

  const abrir = (w?: WhiskyAdmin) => {
    setEditando(w);
    setAbierto(true);
  };

  // Ya vienen ordenados por colección y orden desde la consulta; solo agrupamos.
  const grupos = COLECCIONES.map((c) => ({ c, lista: whiskies.filter((w) => w.coleccion === c) })).filter((g) => g.lista.length);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-neutral-400">{whiskies.length} etiquetas</p>
        <Button size="sm" onClick={() => abrir()}>
          <Plus size={16} aria-hidden="true" /> Nuevo whisky
        </Button>
      </div>

      {whiskies.length === 0 ? (
        <p className="text-center py-10 text-sm text-neutral-500 border border-dashed border-neutral-800 rounded-xl">
          No hay whiskies cargados.
        </p>
      ) : (
        grupos.map(({ c, lista }) => (
          <section key={c} className="space-y-2">
            <h3 className="text-xs font-bold uppercase tracking-widest text-brand-gold">
              {COLECCION_LABEL[c as Coleccion]} <span className="text-neutral-600">· {lista.length}</span>
            </h3>
            <ul className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-2">
              {lista.map((w) => (
                <li key={w.id}>
                  <button
                    type="button"
                    onClick={() => abrir(w)}
                    className={`w-full flex items-center gap-3 rounded-lg border border-white/10 bg-neutral-900 p-2.5 text-left hover:bg-white/5 transition ${w.disponible ? "" : "opacity-55"}`}
                  >
                    {w.logo_url ? (
                      // eslint-disable-next-line @next/next/no-img-element -- logos chicos (SVG/PNG) de Cloudinary
                      <img src={w.logo_url} alt="" className="h-8 w-16 shrink-0 object-contain" />
                    ) : (
                      <span className="h-8 w-16 shrink-0 rounded bg-neutral-800" />
                    )}
                    <span className="min-w-0 flex-1">
                      <span className="block text-sm font-medium text-white truncate">{w.marca}</span>
                      {w.expresion && <span className="block text-xs text-neutral-500 truncate">{w.expresion}</span>}
                    </span>
                    {!w.disponible && <EyeOff size={13} className="shrink-0 text-neutral-500" aria-label="No disponible" />}
                    {w.tiene_hh && (
                      <span className="shrink-0 rounded border border-brand-gold/40 px-1 text-[9px] uppercase text-brand-gold">HH</span>
                    )}
                  </button>
                </li>
              ))}
            </ul>
          </section>
        ))
      )}

      <WhiskyDrawer
        key={abierto ? (editando?.id ?? "nuevo") : "cerrado"}
        isOpen={abierto}
        onClose={() => {
          setAbierto(false);
          setEditando(undefined);
        }}
        whiskyToEdit={editando}
      />
    </div>
  );
}
