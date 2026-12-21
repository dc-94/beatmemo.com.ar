"use client";
// src/components/admin/relacionados/FotosLista.tsx
// Fotos de "Nuestro espacio", editables desde Contenido. En el bloque Museo del
// home muestra solo las marcadas para el home (filtrado en la consulta).
import { useMemo, useState } from "react";
import Image from "next/image";
import { EyeOff, Home, Plus } from "lucide-react";
import EspacioDrawer from "../EspacioDrawer";
import Button from "@/components/ui/Button";
import { getOptimizedImageUrl } from "@/lib/utils";
import type { FotoAdmin } from "@/lib/contenido-relacionado";

export default function FotosLista({ fotos, soloHome }: { fotos: FotoAdmin[]; soloHome: boolean }) {
  const [abierto, setAbierto] = useState(false);
  const [editando, setEditando] = useState<FotoAdmin | undefined>(undefined);
  const inicial = useMemo(() => (soloHome ? { mostrar_home: true } : undefined), [soloHome]);

  const abrir = (f?: FotoAdmin) => {
    setEditando(f);
    setAbierto(true);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-neutral-400">
          {fotos.length} fotos
          {soloHome && <span className="text-neutral-500"> · las de la galería marcadas para el home</span>}
        </p>
        <Button size="sm" onClick={() => abrir()}>
          <Plus size={16} aria-hidden="true" /> Nueva foto
        </Button>
      </div>

      {fotos.length === 0 ? (
        <p className="text-center py-10 text-sm text-neutral-500 border border-dashed border-neutral-800 rounded-xl">
          {soloHome ? "Ninguna foto está marcada para el home: el bloque no se muestra." : "Todavía no hay fotos del espacio."}
        </p>
      ) : (
        <ul className="grid grid-cols-2 lg:grid-cols-3 gap-2.5">
          {fotos.map((f) => (
            <li key={f.id}>
              <button
                type="button"
                onClick={() => abrir(f)}
                className={`w-full text-left overflow-hidden rounded-lg border border-white/10 bg-neutral-900 hover:bg-white/5 transition ${f.visible ? "" : "opacity-55"}`}
              >
                <span className="relative block aspect-[4/3] bg-neutral-800">
                  <Image src={getOptimizedImageUrl(f.imagen_url, 400, 300)} alt="" fill sizes="(max-width:1024px) 50vw, 300px" className="object-cover" />
                  <span className="absolute top-1.5 right-1.5 flex gap-1">
                    {!f.visible && (
                      <span className="inline-flex items-center gap-1 rounded bg-black/75 px-1.5 py-0.5 text-[10px] text-neutral-200">
                        <EyeOff size={10} aria-hidden="true" /> Oculta
                      </span>
                    )}
                    {!soloHome && f.mostrar_home && (
                      <span className="inline-flex items-center gap-1 rounded bg-amber-500/90 px-1.5 py-0.5 text-[10px] font-bold text-black">
                        <Home size={10} aria-hidden="true" /> Home
                      </span>
                    )}
                  </span>
                </span>
                <span className="block px-2.5 py-2">
                  <span className="block text-sm font-medium text-white truncate">{f.titulo || "Sin título"}</span>
                  {f.epigrafe && <span className="block text-xs text-neutral-500 truncate">{f.epigrafe}</span>}
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}

      <EspacioDrawer
        key={editando?.id ?? "nueva"}
        isOpen={abierto}
        onClose={() => {
          setAbierto(false);
          setEditando(undefined);
        }}
        fotoToEdit={editando}
        inicial={inicial}
      />
    </div>
  );
}
