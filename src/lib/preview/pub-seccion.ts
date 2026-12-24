// src/lib/preview/pub-seccion.ts
// Datos PUBLICADOS que necesita el espejo de una sección de /pub.
// Solo lee lo que esa sección muestra (filtro en la base, no en el navegador).
// Platos, fotos y whiskies se guardan al instante desde sus drawers, así que
// lo publicado ES lo último; el borrador del editor solo trae los textos.
import { getSiteContent, type SiteContent } from "@/lib/site-content";
import { getEspacioFotos, getPubFacetas, getWhiskies, type EspacioFoto, type PubItem, type Whisky } from "@/lib/pub-data";
import type { PubSeccionClave } from "@/lib/preview/protocol";

export interface PubSeccionDatos {
  /** site_content de la sección y de su vecina cuando comparten bloque (cocina+variedades, sellos). */
  contenidos: Partial<Record<PubSeccionClave, SiteContent | null>>;
  items: PubItem[];
  variedades: PubItem[];
  fotos: EspacioFoto[];
  whiskies: Whisky[];
}

/** Claves que se renderizan juntas: editar una muestra el bloque entero. */
const JUNTAS: Partial<Record<PubSeccionClave, readonly PubSeccionClave[]>> = {
  pub_cocina: ["pub_cocina", "pub_variedades"],
  pub_variedades: ["pub_cocina", "pub_variedades"],
  pub_sello_1: ["pub_sello_1", "pub_sello_2"],
  pub_sello_2: ["pub_sello_1", "pub_sello_2"],
};

export async function getPubSeccionPreview(clave: PubSeccionClave): Promise<PubSeccionDatos> {
  const claves = JUNTAS[clave] ?? [clave];
  const esCocina = clave === "pub_cocina" || clave === "pub_variedades";
  const faceta =
    clave === "pub_cafe" ? (["cafe"] as const)
    : clave === "pub_ejecutivo" ? (["ejecutivo"] as const)
    : clave === "pub_barra" ? (["barra_autor"] as const)
    : esCocina ? (["cocina", "variedad"] as const)
    : null;

  const [contenidos, facetas, fotos, whiskies] = await Promise.all([
    Promise.all(claves.map(async (c) => [c, await getSiteContent(c)] as const)),
    faceta ? getPubFacetas(faceta) : Promise.resolve({} as Record<string, PubItem[]>),
    clave === "pub_espacio" ? getEspacioFotos() : Promise.resolve([] as EspacioFoto[]),
    clave === "pub_whisky" ? getWhiskies() : Promise.resolve([] as Whisky[]),
  ]);

  return {
    contenidos: Object.fromEntries(contenidos),
    items: esCocina ? facetas.cocina ?? [] : faceta ? facetas[faceta[0]] ?? [] : [],
    variedades: esCocina ? facetas.variedad ?? [] : [],
    fotos,
    whiskies,
  };
}
