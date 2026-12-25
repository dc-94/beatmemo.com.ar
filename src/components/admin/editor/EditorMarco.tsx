"use client";
// src/components/admin/editor/EditorMarco.tsx
// Marco de todo formulario que se publica: campos, espejo opcional a la derecha
// y barra fija Descartar / Publicar. Se registra en la GuardiaCambios
// para que nadie pierda un borrador al cambiar de sección o de página.
// Lo usan EditorShell (Contenido web) y el Rooftop, que pone su propio espejo
// porque muestra juntos los textos y la lista.
import type { ReactNode } from "react";
import Button from "@/components/ui/Button";
import ConEspejo from "./ConEspejo";
import { useRegistrarEditor } from "./GuardiaCambios";

export interface MarcoProps {
  sucio: boolean;
  guardando: boolean;
  onDescartar: () => void;
  /** true si quedó publicado. */
  onPublicar: () => Promise<boolean>;
  children: ReactNode;
}

interface Props extends MarcoProps {
  /** Nombre de la sección, para el aviso de cambios sin publicar. */
  nombre: string;
  /** Vista previa. Solo se muestra en pantallas grandes. */
  espejo?: ReactNode;
}

export default function EditorMarco({ nombre, espejo, sucio, guardando, onDescartar, onPublicar, children }: Props) {
  useRegistrarEditor({ sucio, nombre, publicar: onPublicar });

  // Mientras publica, los campos se bloquean: lo que se tipee durante la
  // subida se perdería al reemplazar el borrador por lo publicado.
  const campos = (
    <fieldset disabled={guardando} className="space-y-5 min-w-0 border-0 p-0 disabled:opacity-70">
      {children}
    </fieldset>
  );

  const barra = (
    <div className="sticky bottom-20 md:bottom-4 z-10 space-y-3 rounded-lg border border-white/10 bg-neutral-950/95 backdrop-blur px-4 py-3">
      <p className="flex items-center gap-2 text-xs" aria-live="polite">
        {sucio ? (
          <>
            <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse" aria-hidden="true" />
            <span className="text-amber-300">Cambios sin publicar</span>
          </>
        ) : (
          <span className="text-neutral-500">Todo publicado</span>
        )}
      </p>
      {/* Dos mitades iguales: quedan alineados en cualquier ancho. */}
      <div className="grid grid-cols-2 gap-3">
        <Button type="button" variant="secondary" size="sm" className="whitespace-nowrap" disabled={!sucio || guardando} onClick={onDescartar}>
          Descartar
        </Button>
        <Button type="button" size="sm" className="whitespace-nowrap" disabled={!sucio || guardando} onClick={() => void onPublicar()}>
          {guardando ? "Publicando…" : "Publicar"}
        </Button>
      </div>
    </div>
  );

  if (!espejo) {
    return (
      <div className="max-w-2xl space-y-5">
        {campos}
        {barra}
      </div>
    );
  }

  return (
    <ConEspejo espejo={espejo}>
      {campos}
      {barra}
    </ConEspejo>
  );
}
