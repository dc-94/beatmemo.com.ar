"use client";
// src/components/admin/editor/EditorShell.tsx
// Esqueleto común de cada editor visual: campos a la izquierda, espejo a la
// derecha (solo pantallas grandes) y barra fija Descartar / Publicar.
import { useEffect, type ReactNode } from "react";
import { Monitor } from "lucide-react";
import Button from "@/components/ui/Button";
import PreviewFrame from "./PreviewFrame";
import type { HeroDraft, PageHeroDraft, PreviewClave } from "@/lib/preview/protocol";

interface Props {
  clave: PreviewClave;
  draft: HeroDraft | PageHeroDraft;
  sucio: boolean;
  guardando: boolean;
  onDescartar: () => void;
  onPublicar: () => void;
  children: ReactNode;
}

export default function EditorShell({ clave, draft, sucio, guardando, onDescartar, onPublicar, children }: Props) {
  // Aviso del navegador si cierran la pestaña con cambios sin publicar.
  useEffect(() => {
    if (!sucio) return;
    const onBeforeUnload = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", onBeforeUnload);
    return () => window.removeEventListener("beforeunload", onBeforeUnload);
  }, [sucio]);

  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)] lg:items-start">
      <div className="space-y-5">
        {children}

        <div className="sticky bottom-20 md:bottom-4 z-10 flex items-center gap-3 rounded-lg border border-white/10 bg-neutral-950/95 backdrop-blur px-4 py-3">
          <span className="flex-1 flex items-center gap-2 text-xs">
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
            Descartar
          </Button>
          <Button type="button" size="sm" disabled={!sucio || guardando} onClick={onPublicar}>
            {guardando ? "Publicando…" : "Publicar"}
          </Button>
        </div>
      </div>

      <div className="hidden lg:block lg:sticky lg:top-6">
        <PreviewFrame clave={clave} draft={draft} />
      </div>
      <p className="lg:hidden flex items-center gap-2 text-xs text-neutral-500">
        <Monitor size={14} /> La vista previa en vivo se ve desde una computadora.
      </p>
    </div>
  );
}
