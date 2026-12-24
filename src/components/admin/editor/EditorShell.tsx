"use client";
// src/components/admin/editor/EditorShell.tsx
// Esqueleto común de cada editor: campos a la izquierda, espejo a la derecha
// (solo si la sección ya tiene espejo y en pantallas grandes) y barra fija
// Descartar cambios / Publicar. Se registra en la GuardiaCambios para que
// nadie pierda un borrador al cambiar de sección o de página.
import type { ReactNode } from "react";
import { Monitor } from "lucide-react";
import Button from "@/components/ui/Button";
import PreviewFrame from "./PreviewFrame";
import { useRegistrarEditor } from "./GuardiaCambios";
import { isPreviewClave, type HeroDraft, type PageHeroDraft } from "@/lib/preview/protocol";
import { entrada, type ContenidoClave } from "@/lib/contenido-registro";

interface Props {
  clave: ContenidoClave;
  draft: HeroDraft | PageHeroDraft;
  /** Ver PreviewFrame: un valor nuevo recarga el espejo. */
  recarga?: unknown;
  sucio: boolean;
  guardando: boolean;
  onDescartar: () => void;
  /** true si quedó publicado. */
  onPublicar: () => Promise<boolean>;
  children: ReactNode;
}

export default function EditorShell({ clave, draft, recarga, sucio, guardando, onDescartar, onPublicar, children }: Props) {
  useRegistrarEditor({ sucio, nombre: entrada(clave).nombre, publicar: onPublicar });

  // Mientras publica, los campos se bloquean: lo que se tipee durante la
  // subida se perdería al reemplazar el borrador por lo publicado.
  const campos = (
    <fieldset disabled={guardando} className="space-y-5 min-w-0 border-0 p-0 m-0 disabled:opacity-70">
      {children}
    </fieldset>
  );

  const barra = (
    <div className="sticky bottom-20 md:bottom-4 z-10 flex flex-wrap items-center gap-3 rounded-lg border border-white/10 bg-neutral-950/95 backdrop-blur px-4 py-3">
      <span className="flex-1 min-w-[10rem] flex items-center gap-2 text-xs" aria-live="polite">
        {sucio ? (
          <>
            <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse" aria-hidden="true" />
            <span className="text-amber-300">Cambios sin publicar</span>
          </>
        ) : (
          <span className="text-neutral-500">Todo publicado</span>
        )}
      </span>
      <Button type="button" variant="ghost" size="sm" disabled={!sucio || guardando} onClick={onDescartar}>
        Descartar cambios
      </Button>
      <Button type="button" size="sm" disabled={!sucio || guardando} onClick={() => void onPublicar()}>
        {guardando ? "Publicando…" : "Publicar"}
      </Button>
    </div>
  );

  if (!isPreviewClave(clave)) {
    return (
      <div className="max-w-2xl space-y-5">
        {campos}
        {barra}
      </div>
    );
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)] lg:items-start">
      <div className="space-y-5">
        {campos}
        {barra}
      </div>

      <div className="hidden lg:block lg:sticky lg:top-6">
        <PreviewFrame clave={clave} draft={draft} recarga={recarga} />
      </div>
      <p className="lg:hidden flex items-center gap-2 text-xs text-neutral-500">
        <Monitor size={14} aria-hidden="true" /> La vista previa en vivo se ve desde una computadora.
      </p>
    </div>
  );
}
