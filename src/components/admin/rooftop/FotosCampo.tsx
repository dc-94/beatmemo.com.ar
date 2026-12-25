"use client";
// src/components/admin/rooftop/FotosCampo.tsx
// Varias fotos en orden (portada y tipos de evento). Se eligen de a una o
// varias juntas; quedan locales y se suben recién al guardar.
import { useId } from "react";
import { ArrowLeft, ArrowRight, ImagePlus, Trash2 } from "lucide-react";
import { IMAGEN_TIPOS } from "@/lib/cloudinary-upload";
import { MAX_FOTOS_ROOFTOP } from "@/lib/validations/rooftop";

interface Props {
  etiqueta: string;
  valor: string[];
  onCambio: (fotos: string[]) => void;
  /** Archivo → URL local, o null si no sirve (ya avisó por qué). */
  elegir: (file: File) => string | null;
  ayuda?: string;
  error?: string;
}

export default function FotosCampo({ etiqueta, valor, onCambio, elegir, ayuda, error }: Props) {
  const id = useId();
  const libres = MAX_FOTOS_ROOFTOP - valor.length;

  const agregar = (files: FileList | null) => {
    const nuevas = Array.from(files ?? []).slice(0, libres).map(elegir).filter((u): u is string => u !== null);
    if (nuevas.length > 0) onCambio([...valor, ...nuevas]);
  };
  const mover = (i: number, paso: -1 | 1) => {
    const nueva = [...valor];
    [nueva[i], nueva[i + paso]] = [nueva[i + paso], nueva[i]];
    onCambio(nueva);
  };

  const boton = "grid h-9 flex-1 place-items-center text-neutral-300 hover:bg-white/10 hover:text-white disabled:opacity-25";

  return (
    <div role="group" aria-label={etiqueta}>
      <p className="mb-1 flex justify-between text-sm text-neutral-400">
        {etiqueta} <span className="text-xs text-neutral-500">{valor.length}/{MAX_FOTOS_ROOFTOP}</span>
      </p>
      <ol className="grid grid-cols-2 gap-2 sm:grid-cols-3">
        {valor.map((url, i) => (
          <li key={url} className="overflow-hidden rounded-lg border border-neutral-800 bg-neutral-950">
            {/* eslint-disable-next-line @next/next/no-img-element -- miniatura local o de Cloudinary */}
            <img src={url} alt={`Foto ${i + 1}`} className="aspect-[4/3] w-full object-cover" />
            <span className="flex border-t border-neutral-800">
              <button type="button" className={boton} disabled={i === 0} onClick={() => mover(i, -1)} aria-label={`Mover foto ${i + 1} antes`}>
                <ArrowLeft size={14} aria-hidden="true" />
              </button>
              <button type="button" className={boton} disabled={i === valor.length - 1} onClick={() => mover(i, 1)} aria-label={`Mover foto ${i + 1} después`}>
                <ArrowRight size={14} aria-hidden="true" />
              </button>
              <button type="button" className={`${boton} text-red-400 hover:text-red-300`} onClick={() => onCambio(valor.filter((_, k) => k !== i))} aria-label={`Quitar foto ${i + 1}`}>
                <Trash2 size={14} aria-hidden="true" />
              </button>
            </span>
          </li>
        ))}
        {libres > 0 && (
          <li>
            <input
              id={id}
              type="file"
              multiple
              accept={IMAGEN_TIPOS.join(",")}
              className="peer sr-only"
              onChange={(e) => {
                agregar(e.target.files);
                e.target.value = ""; // permite volver a elegir el mismo archivo
              }}
            />
            <label
              htmlFor={id}
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                agregar(e.dataTransfer.files);
              }}
              className={`flex h-full min-h-28 cursor-pointer flex-col items-center justify-center gap-1.5 rounded-lg border border-dashed text-xs text-neutral-400 hover:border-neutral-500 hover:text-white peer-focus-visible:outline-2 peer-focus-visible:outline-brand-gold ${error ? "border-red-500/70" : "border-neutral-700"}`}
            >
              <ImagePlus size={18} aria-hidden="true" /> Agregar fotos
            </label>
          </li>
        )}
      </ol>
      {ayuda && <p className="mt-1.5 text-xs text-neutral-500">{ayuda}</p>}
      {error && <p role="alert" className="mt-1 text-xs text-red-500">{error}</p>}
    </div>
  );
}
