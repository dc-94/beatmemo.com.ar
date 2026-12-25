"use client";
// src/components/admin/relacionados/RecorridoLista.tsx
// Fotos del recorrido histórico de /museo, en el orden en que se ven en el
// sitio. Las flechas guardan el orden al tocarlas; tocar una foto la edita.
import { useOptimistic, useState, useTransition } from "react";
import Image from "next/image";
import { ArrowDown, ArrowUp, EyeOff, ImageOff, Plus } from "lucide-react";
import { toast } from "sonner";
import MuseoFotoDrawer from "../MuseoFotoDrawer";
import Button from "@/components/ui/Button";
import { reorderMuseo } from "@/actions/museo-galeria";
import { getOptimizedImageUrl } from "@/lib/utils";
import { MIN_FOTOS_RECORRIDO } from "@/lib/contenido-registro";
import type { FotoRecorridoAdmin } from "@/lib/contenido-relacionado";

export default function RecorridoLista({ fotos }: { fotos: FotoRecorridoAdmin[] }) {
  const [abierto, setAbierto] = useState(false);
  const [editando, setEditando] = useState<FotoRecorridoAdmin | undefined>(undefined);

  // El orden nuevo se ve al instante; si falla, vuelve solo al de la base.
  const [lista, setLista] = useOptimistic(fotos);
  const [guardandoOrden, startTransition] = useTransition();

  const abrir = (f?: FotoRecorridoAdmin) => {
    setEditando(f);
    setAbierto(true);
  };

  const mover = (i: number, paso: -1 | 1) => {
    const j = i + paso;
    if (j < 0 || j >= lista.length) return;
    const nueva = [...lista];
    [nueva[i], nueva[j]] = [nueva[j], nueva[i]];
    startTransition(async () => {
      setLista(nueva);
      try {
        const res = await reorderMuseo(nueva.map((f) => f.id));
        if (!res.success) toast.error(res.error ?? "No se pudo guardar el orden.");
      } catch (e) {
        console.error("[RecorridoLista]", e);
        toast.error("No se pudo guardar el orden. Revisá tu conexión.");
      }
    });
  };

  const publicadas = lista.filter((f) => f.activo && f.imagen_url).length;
  const sinFoto = lista.filter((f) => !f.imagen_url).length;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-neutral-400">
          {lista.length} fotos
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

      {lista.length === 0 ? (
        <p className="text-center py-10 text-sm text-neutral-500 border border-dashed border-neutral-800 rounded-xl">
          Todavía no hay fotos en el recorrido.
        </p>
      ) : (
        <ol className="space-y-2" aria-busy={guardandoOrden}>
          {lista.map((f, i) => (
            <li
              key={f.id}
              className={`flex items-stretch overflow-hidden rounded-lg border border-white/10 bg-neutral-900 ${f.activo ? "" : "opacity-55"}`}
            >
              <button type="button" onClick={() => abrir(f)} className="flex min-w-0 flex-1 items-center gap-3 p-2 text-left hover:bg-white/5 transition-colors">
                <span className="relative grid h-16 w-20 shrink-0 place-items-center overflow-hidden rounded bg-neutral-950 text-neutral-600">
                  {f.imagen_url ? (
                    <Image src={getOptimizedImageUrl(f.imagen_url, 240, 192)} alt="" fill sizes="80px" className="object-cover" />
                  ) : (
                    <ImageOff size={18} aria-hidden="true" />
                  )}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-medium text-white">
                    <span className="mr-1.5 text-neutral-500">{i + 1}.</span>
                    {f.titulo || "Sin título"}
                  </span>
                  {f.epoca && <span className="block truncate text-xs text-neutral-400">{f.epoca}</span>}
                  {!f.imagen_url && <span className="block text-xs text-amber-300">Falta la imagen</span>}
                  {!f.activo && (
                    <span className="inline-flex items-center gap-1 text-xs text-neutral-300">
                      <EyeOff size={11} aria-hidden="true" /> Oculta
                    </span>
                  )}
                </span>
              </button>
              <span className="flex shrink-0 flex-col border-l border-white/10">
                <BotonMover sentido="antes" titulo={f.titulo} disabled={i === 0 || guardandoOrden} onClick={() => mover(i, -1)} />
                <BotonMover sentido="después" titulo={f.titulo} disabled={i === lista.length - 1 || guardandoOrden} onClick={() => mover(i, 1)} />
              </span>
            </li>
          ))}
        </ol>
      )}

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

function BotonMover({
  sentido, titulo, disabled, onClick,
}: {
  sentido: "antes" | "después";
  titulo: string;
  disabled: boolean;
  onClick: () => void;
}) {
  const Icono = sentido === "antes" ? ArrowUp : ArrowDown;
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={`Mover ${titulo || "la foto"} ${sentido}`}
      className="grid min-h-11 w-11 flex-1 place-items-center text-neutral-400 hover:bg-white/5 hover:text-white disabled:opacity-30 disabled:hover:bg-transparent"
    >
      <Icono size={16} aria-hidden="true" />
    </button>
  );
}
