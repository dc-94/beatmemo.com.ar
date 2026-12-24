"use client";
// src/components/admin/editor/ImagenCampo.tsx
// Selector de imagen local: elegir o arrastrar → se ve al instante, se sube
// recién al publicar/guardar. Único selector de imágenes del admin (editor
// visual y drawers); reemplazó al widget de Cloudinary.
import { useId, useState, type DragEvent, type ReactNode } from "react";
import { ImagePlus, RefreshCw, Trash2 } from "lucide-react";
import { IMAGEN_TIPOS } from "@/lib/cloudinary-upload";

interface Props {
  etiqueta: ReactNode;
  valor: string;
  onElegir: (file: File) => void;
  onQuitar?: () => void;
  /** Versión chica para filas (slides del hero). */
  compacto?: boolean;
  /** "contain" para logos (PNG transparente): se ven enteros, sin recorte. */
  ajuste?: "cover" | "contain";
  /** Qué botón dispara la subida, para el texto de estado. */
  accion?: "publicar" | "guardar";
  /** Mensaje de validación del formulario. */
  error?: string;
}

const ACCEPT = IMAGEN_TIPOS.join(",");

export default function ImagenCampo({
  etiqueta, valor, onElegir, onQuitar, compacto = false, ajuste = "cover", accion = "publicar", error,
}: Props) {
  const id = useId();
  const [arrastrando, setArrastrando] = useState(false);
  const pendiente = valor.startsWith("blob:");
  const encaje = ajuste === "contain" ? "object-contain p-1" : "object-cover";
  const mensajeError = error ? <p role="alert" className="text-red-500 text-xs mt-1">{error}</p> : null;

  const tomar = (files: FileList | null) => {
    const file = files?.[0];
    if (file) onElegir(file);
  };
  const onDrop = (e: DragEvent) => {
    e.preventDefault();
    setArrastrando(false);
    tomar(e.dataTransfer.files);
  };

  // El input real va oculto; los <label htmlFor> lo abren (accesible por teclado).
  const input = (
    <input
      id={id}
      type="file"
      accept={ACCEPT}
      className="sr-only"
      onChange={(e) => {
        tomar(e.target.files);
        e.target.value = ""; // permite volver a elegir el mismo archivo
      }}
    />
  );

  if (!valor) {
    return (
      <div>
        {!compacto && <p className="block text-sm text-neutral-400 mb-1">{etiqueta}</p>}
        {input}
        <label
          htmlFor={id}
          onDragOver={(e) => { e.preventDefault(); setArrastrando(true); }}
          onDragLeave={() => setArrastrando(false)}
          onDrop={onDrop}
          className={`flex flex-col items-center justify-center gap-1.5 rounded-lg border border-dashed cursor-pointer transition-colors text-center ${
            compacto ? "h-16 px-2 text-[11px]" : "py-6 px-4 text-sm"
          } ${
            arrastrando
              ? "border-brand-gold bg-brand-gold/10 text-white"
              : error
                ? "border-red-500/70 text-neutral-300 hover:text-white"
                : "border-neutral-700 text-neutral-400 hover:border-neutral-500 hover:text-white"
          }`}
        >
          <ImagePlus size={compacto ? 16 : 20} aria-hidden="true" />
          <span>{compacto ? etiqueta : "Elegí o arrastrá una imagen"}</span>
        </label>
        {mensajeError}
      </div>
    );
  }

  if (compacto) {
    return (
      <div>
        {input}
        <div
          onDragOver={(e) => { e.preventDefault(); setArrastrando(true); }}
          onDragLeave={() => setArrastrando(false)}
          onDrop={onDrop}
          className={`relative rounded-lg border bg-neutral-900 p-1 ${arrastrando ? "border-brand-gold" : "border-neutral-800"}`}
        >
          {/* eslint-disable-next-line @next/next/no-img-element -- miniatura local o de Cloudinary */}
          <img src={valor} alt="" className={`h-14 w-full ${encaje} rounded`} />
          <div className="absolute top-1 right-1 flex gap-1">
            <label htmlFor={id} title="Cambiar imagen" className="cursor-pointer p-1.5 rounded bg-black/70 text-neutral-200 hover:text-white">
              <RefreshCw size={12} aria-hidden="true" />
              <span className="sr-only">Cambiar imagen</span>
            </label>
            {onQuitar && (
              <button type="button" onClick={onQuitar} title="Quitar imagen" className="p-1.5 rounded bg-black/70 text-red-400 hover:text-red-300">
                <Trash2 size={12} aria-hidden="true" />
                <span className="sr-only">Quitar imagen</span>
              </button>
            )}
          </div>
        </div>
      </div>
    );
  }

  // Con imagen: la miniatura misma abre el selector, y los botones dicen qué hacen
  // (los íconos solos no se entendían: "no tengo dónde subir otra").
  return (
    <div>
      <p className="block text-sm text-neutral-400 mb-1">{etiqueta}</p>
      {input}
      <div
        onDragOver={(e) => { e.preventDefault(); setArrastrando(true); }}
        onDragLeave={() => setArrastrando(false)}
        onDrop={onDrop}
        className={`flex flex-col sm:flex-row sm:items-center gap-3 rounded-lg border bg-neutral-900 p-2 transition-colors ${
          arrastrando ? "border-brand-gold bg-brand-gold/10" : "border-neutral-800"
        }`}
      >
        <label htmlFor={id} className="group relative block shrink-0 cursor-pointer overflow-hidden rounded" title="Cambiar imagen">
          {/* eslint-disable-next-line @next/next/no-img-element -- miniatura local o de Cloudinary */}
          <img src={valor} alt="" className={`h-20 w-full sm:w-36 ${encaje} transition-opacity group-hover:opacity-60`} />
          <span className="absolute inset-0 grid place-items-center text-white opacity-0 group-hover:opacity-100 transition-opacity">
            <RefreshCw size={18} aria-hidden="true" />
          </span>
        </label>

        <div className="flex-1 min-w-0 space-y-2">
          <p className="text-xs">
            {pendiente ? (
              <span className="inline-flex items-center gap-1.5 text-amber-300">
                <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-pulse" aria-hidden="true" />
                Nueva: se sube al {accion}
              </span>
            ) : (
              <span className="text-neutral-500">{accion === "publicar" ? "Publicada" : "Guardada"} · arrastrá otra encima para reemplazarla</span>
            )}
          </p>
          <div className="flex flex-wrap gap-2">
            <label
              htmlFor={id}
              className="inline-flex items-center gap-1.5 cursor-pointer rounded-md border border-neutral-700 px-3 py-1.5 text-xs font-semibold text-neutral-200 hover:border-neutral-500 hover:text-white"
            >
              <ImagePlus size={14} aria-hidden="true" /> Subir otra imagen
            </label>
            {onQuitar && (
              <button
                type="button"
                onClick={onQuitar}
                className="inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold text-red-400 hover:bg-red-950/60 hover:text-red-300"
              >
                <Trash2 size={14} aria-hidden="true" /> Quitar
              </button>
            )}
          </div>
        </div>
      </div>
      {mensajeError}
    </div>
  );
}
