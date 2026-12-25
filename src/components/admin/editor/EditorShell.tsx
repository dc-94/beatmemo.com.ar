"use client";
// src/components/admin/editor/EditorShell.tsx
// Editor de una sección de Contenido web: el marco común (EditorMarco) más el
// espejo en vivo, solo si la sección ya tiene uno.
import EditorMarco, { type MarcoProps } from "./EditorMarco";
import PreviewFrame from "./PreviewFrame";
import { isPreviewClave, type HeroDraft, type PageHeroDraft } from "@/lib/preview/protocol";
import { entrada, type ContenidoClave } from "@/lib/contenido-registro";

interface Props extends MarcoProps {
  clave: ContenidoClave;
  draft: HeroDraft | PageHeroDraft;
  /** Ver PreviewFrame: un valor nuevo recarga el espejo. */
  recarga?: unknown;
}

export default function EditorShell({ clave, draft, recarga, ...marco }: Props) {
  return (
    <EditorMarco
      {...marco}
      nombre={entrada(clave).nombre}
      espejo={isPreviewClave(clave) ? <PreviewFrame clave={clave} draft={draft} recarga={recarga} /> : undefined}
    />
  );
}
