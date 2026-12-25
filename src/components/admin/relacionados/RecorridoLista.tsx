"use client";
// src/components/admin/relacionados/RecorridoLista.tsx
// Fotos del recorrido histórico de /museo, en el orden en que se ven en el sitio.
import { useState } from "react";
import { Plus } from "lucide-react";
import MuseoFotoDrawer from "../MuseoFotoDrawer";
import ListaOrdenable from "./ListaOrdenable";
import Button from "@/components/ui/Button";
import { reorderMuseo } from "@/actions/museo-galeria";
import { MIN_FOTOS_RECORRIDO } from "@/lib/contenido-registro";
import type { FotoRecorridoAdmin } from "@/lib/contenido-relacionado";

export default function RecorridoLista({ fotos }: { fotos: FotoRecorridoAdmin[] }) {
  const [abierto, setAbierto] = useState(false);
  const [editando, setEditando] = useState<FotoRecorridoAdmin | undefined>(undefined);

  const abrir = (f?: FotoRecorridoAdmin) => {
    setEditando(f);
    setAbierto(true);
  };

  const publicadas = fotos.filter((f) => f.activo && f.imagen_url).length;
  const sinFoto = fotos.filter((f) => !f.imagen_url).length;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-neutral-400">
          {fotos.length} fotos
          {sinFoto > 0 && <span className="text-amber-300"> · {sinFoto} sin imagen todavía</span>}
        </p>
        <Button size="sm" onClick={() => abrir()}>
          <Plus size={16} aria-hidden="true" /> Nueva foto
        </Button>
      </div>

      {publicadas < MIN_FOTOS_RECORRIDO && (
        <p className="rounded-lg border border-amber-400/30 bg-amber-400/5 px-3 py-2 text-xs text-amber-200">
          La galería aparece en el sitio con {MIN_FOTOS_RECORRIDO} fotos visibles y con imagen (van {publicadas}). Mientras tanto se ve la línea de tiempo.
        </p>
      )}

      <ListaOrdenable
        items={fotos}
        vacio="Todavía no hay fotos en el recorrido."
        onAbrir={abrir}
        onOrdenar={reorderMuseo}
        fila={(f) => ({
          titulo: f.titulo || "Sin título",
          nombre: f.titulo || "la foto",
          detalle: f.epoca,
          imagen: f.imagen_url ?? "",
          aviso: f.imagen_url ? undefined : "Falta la imagen",
        })}
      />

      <MuseoFotoDrawer
        key={editando?.id ?? "nueva"}
        isOpen={abierto}
        onClose={() => {
          setAbierto(false);
          setEditando(undefined);
        }}
        foto={editando}
      />
    </div>
  );
}
