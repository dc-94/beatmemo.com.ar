"use client";
// src/components/admin/relacionados/ListaOrdenable.tsx
// Lista del admin que se ordena con flechas. El orden nuevo se ve al instante y
// se guarda al tocar; si falla, vuelve solo al de la base. Tocar una fila la edita.
// La usan el recorrido del museo y las 4 listas del Rooftop.
import { useOptimistic, useTransition, type ReactNode } from "react";
import Image from "next/image";
import { ArrowDown, ArrowUp, EyeOff, ImageOff } from "lucide-react";
import { toast } from "sonner";
import { getOptimizedImageUrl } from "@/lib/utils";
import type { ActionResponse } from "@/lib/guard";

export interface Fila {
  titulo: ReactNode;
  /** Para lectores de pantalla: "Mover {nombre} antes". */
  nombre: string;
  detalle?: string;
  /** undefined = la lista no lleva fotos; "" = lleva, y falta. */
  imagen?: string;
  /** Logo entero sobre fondo claro, sin recortar. */
  logo?: boolean;
  /** Lo que falta para que se vea en el sitio. */
  aviso?: string;
}

interface Props<T> {
  items: T[];
  fila: (item: T) => Fila;
  vacio: string;
  onAbrir: (item: T) => void;
  onOrdenar: (ids: string[]) => Promise<ActionResponse>;
}

export default function ListaOrdenable<T extends { id: string; activo: boolean }>({ items, fila, vacio, onAbrir, onOrdenar }: Props<T>) {
  const [lista, setLista] = useOptimistic(items);
  const [guardando, startTransition] = useTransition();

  const mover = (i: number, paso: -1 | 1) => {
    const j = i + paso;
    if (j < 0 || j >= lista.length) return;
    const nueva = [...lista];
    [nueva[i], nueva[j]] = [nueva[j], nueva[i]];
    startTransition(async () => {
      setLista(nueva);
      try {
        const res = await onOrdenar(nueva.map((x) => x.id));
        if (!res.success) toast.error(res.error ?? "No se pudo guardar el orden.");
      } catch (e) {
        console.error("[ListaOrdenable]", e);
        toast.error("No se pudo guardar el orden. Revisá tu conexión.");
      }
    });
  };

  if (lista.length === 0) {
    return <p className="text-center py-10 text-sm text-neutral-500 border border-dashed border-neutral-800 rounded-xl">{vacio}</p>;
  }

  return (
    <ol className="space-y-2" aria-busy={guardando}>
      {lista.map((item, i) => {
        const f = fila(item);
        return (
          <li
            key={item.id}
            className={`flex items-stretch overflow-hidden rounded-lg border border-white/10 bg-neutral-900 ${item.activo ? "" : "opacity-55"}`}
          >
            <button type="button" onClick={() => onAbrir(item)} className="flex min-w-0 flex-1 items-center gap-3 p-2 text-left hover:bg-white/5 transition-colors">
              {f.imagen !== undefined && (
                <span className={`relative grid h-16 w-20 shrink-0 place-items-center overflow-hidden rounded text-neutral-600 ${f.logo ? "bg-[#e5e5e5]" : "bg-neutral-950"}`}>
                  {!f.imagen ? (
                    <ImageOff size={18} aria-hidden="true" />
                  ) : f.logo ? (
                    <Image src={f.imagen} alt="" fill sizes="80px" className="object-contain p-1.5" />
                  ) : (
                    <Image src={getOptimizedImageUrl(f.imagen, 240, 192)} alt="" fill sizes="80px" className="object-cover" />
                  )}
                </span>
              )}
              <span className="min-w-0 flex-1 py-1">
                <span className="block truncate text-sm font-medium text-white">
                  <span className="mr-1.5 text-neutral-500">{i + 1}.</span>
                  {f.titulo}
                </span>
                {f.detalle && <span className="block truncate text-xs text-neutral-400">{f.detalle}</span>}
                {f.aviso && <span className="block text-xs text-amber-300">{f.aviso}</span>}
                {!item.activo && (
                  <span className="inline-flex items-center gap-1 text-xs text-neutral-300">
                    <EyeOff size={11} aria-hidden="true" /> No se ve en el sitio
                  </span>
                )}
              </span>
            </button>
            <span className="flex shrink-0 flex-col border-l border-white/10">
              <BotonMover sentido="antes" nombre={f.nombre} disabled={i === 0 || guardando} onClick={() => mover(i, -1)} />
              <BotonMover sentido="después" nombre={f.nombre} disabled={i === lista.length - 1 || guardando} onClick={() => mover(i, 1)} />
            </span>
          </li>
        );
      })}
    </ol>
  );
}

function BotonMover({
  sentido, nombre, disabled, onClick,
}: {
  sentido: "antes" | "después";
  nombre: string;
  disabled: boolean;
  onClick: () => void;
}) {
  const Icono = sentido === "antes" ? ArrowUp : ArrowDown;
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={`Mover ${nombre} ${sentido}`}
      className="grid min-h-11 w-11 flex-1 place-items-center text-neutral-400 hover:bg-white/5 hover:text-white disabled:opacity-30 disabled:hover:bg-transparent"
    >
      <Icono size={16} aria-hidden="true" />
    </button>
  );
}
