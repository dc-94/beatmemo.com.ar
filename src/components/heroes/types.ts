// src/components/heroes/types.ts
import type { SiteContent } from "@/lib/site-content";

/** Lo que un encabezado de página necesita de site_content. */
export type HeroContenido = Pick<
  SiteContent,
  "imagen_url" | "imagen_bn" | "alt_texto" | "titulo" | "subtitulo" | "cuerpo" | "cta_mostrar" | "cta_texto" | "cta_link"
>;
