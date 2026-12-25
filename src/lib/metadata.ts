// src/lib/metadata.ts
// Lo que cada página pública le dice a Google y a las redes. Página nueva =
// un llamado a metadataPagina() con su propia ruta.
//
// La ruta es obligatoria a propósito: antes el canonical vivía en el layout raíz
// y todas las páginas lo heredaban, o sea que le decían a Google "soy una copia
// del inicio, no me muestres". Además, el openGraph de una página REEMPLAZA al
// del layout entero (Next no los combina), así que se arma completo acá.
import type { Metadata } from "next";

interface PaginaPublica {
  /** Dirección oficial, sin dominio: "/agenda". metadataBase le agrega el dominio. */
  ruta: `/${string}`;
  /** Sin "| Beatmemo": lo agrega el layout raíz. */
  titulo: string;
  descripcion: string;
  /** 1200×630, dentro de /public/og. */
  imagen: `/og/${string}`;
  /** Textos al compartir por WhatsApp o redes, si conviene que sean distintos. */
  social?: { titulo?: string; descripcion?: string };
}

export function metadataPagina({ ruta, titulo, descripcion, imagen, social }: PaginaPublica): Metadata {
  return {
    title: titulo,
    description: descripcion,
    alternates: { canonical: ruta },
    openGraph: {
      type: "website",
      siteName: "Beatmemo",
      locale: "es_AR",
      url: ruta,
      title: social?.titulo ?? `${titulo} | Beatmemo`,
      description: social?.descripcion ?? descripcion,
      images: [{ url: imagen, width: 1200, height: 630 }],
    },
  };
}
